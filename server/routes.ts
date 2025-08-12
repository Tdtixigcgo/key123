import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertGreetingKeySchema, updateGreetingKeySchema } from "@shared/schema";
import { qrService } from "./services/qr-service";
import { fileService } from "./services/file-service";
import multer from "multer";
import rateLimit from "express-rate-limit";

// Rate limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes  
  max: 10, // limit each IP to 10 requests per windowMs
});

// File upload configuration
const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'musicFile' && file.mimetype === 'audio/mpeg') {
      cb(null, true);
    } else if (file.fieldname === 'logo' && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting
  app.use('/api', generalLimiter);
  
  // Setup authentication
  await setupAuth(app);

  // Ensure uploads directory exists
  await fileService.ensureUploadsDir();

  // Public route to get greeting by key
  app.get('/api/greeting/:code', async (req, res) => {
    try {
      const { code } = req.params;
      const greetingKey = await storage.getGreetingKeyByCode(code.toUpperCase());
      
      if (!greetingKey) {
        return res.status(404).json({ 
          error: 'Key không hợp lệ', 
          message: 'Mã key bạn nhập không tồn tại hoặc đã hết hạn.' 
        });
      }

      // Record view
      await storage.recordView({
        keyId: greetingKey.id,
        userAgent: req.get('User-Agent') || '',
        ipAddress: req.ip,
      });

      // Increment view count
      await storage.incrementViewCount(greetingKey.id);

      res.json({
        id: greetingKey.id,
        title: greetingKey.title,
        message: greetingKey.message,
        musicFileName: greetingKey.musicFileName,
        viewCount: greetingKey.viewCount + 1,
      });
    } catch (error) {
      console.error('Error fetching greeting:', error);
      res.status(500).json({ error: 'Lỗi hệ thống', message: 'Vui lòng thử lại sau.' });
    }
  });

  // Public route to serve music files
  app.get('/api/music/:filename', (req, res) => {
    const { filename } = req.params;
    res.sendFile(fileService.getMusicPath(filename), (err) => {
      if (err) {
        res.status(404).json({ error: 'File không tồn tại' });
      }
    });
  });

  // Public route to increment scan count
  app.post('/api/greeting/:code/scan', async (req, res) => {
    try {
      const { code } = req.params;
      const greetingKey = await storage.getGreetingKeyByCode(code.toUpperCase());
      
      if (!greetingKey) {
        return res.status(404).json({ error: 'Key không hợp lệ' });
      }

      await storage.incrementScanCount(greetingKey.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error recording scan:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  // Public statistics
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStatistics();
      res.json({
        totalScans: stats.totalViews + stats.totalScans,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  // Protected routes - require authentication
  function requireAuth(req: any, res: any, next: any) {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  }

  // Get user's greeting keys
  app.get('/api/keys', requireAuth, async (req: any, res) => {
    try {
      const keys = await storage.getGreetingKeysByUser(req.user.id);
      res.json(keys);
    } catch (error) {
      console.error('Error fetching keys:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  // Create new greeting key
  app.post('/api/keys', requireAuth, strictLimiter, upload.fields([
    { name: 'musicFile', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      const keyData = insertGreetingKeySchema.parse({
        ...req.body,
        isActive: req.body.isActive === 'true',
        createdBy: req.user.id,
      });

      // Handle file uploads
      const files = req.files as { [fieldname: string]: any[] };
      if (files.musicFile) {
        keyData.musicFileName = files.musicFile[0].originalname;
        keyData.musicFilePath = files.musicFile[0].filename;
      }
      if (files.logo) {
        keyData.logoPath = files.logo[0].filename;
      }

      const greetingKey = await storage.createGreetingKey(keyData);

      // Generate QR code
      try {
        const qrPath = await qrService.generateQR(greetingKey.code, {
          color: greetingKey.qrColor,
          bgColor: greetingKey.qrBgColor,
          logoPath: greetingKey.logoPath,
        });

        await storage.updateGreetingKey({
          id: greetingKey.id,
          qrCodePath: qrPath,
        });
      } catch (qrError) {
        console.error('Error generating QR code:', qrError);
      }

      res.json(greetingKey);
    } catch (error) {
      console.error('Error creating key:', error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Lỗi hệ thống' });
      }
    }
  });

  // Update greeting key
  app.put('/api/keys/:id', requireAuth, upload.fields([
    { name: 'musicFile', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      const { id } = req.params;
      const existing = await storage.getGreetingKey(id);
      
      if (!existing || existing.createdBy !== req.user.id) {
        return res.status(404).json({ error: 'Key không tồn tại' });
      }

      const updateData = updateGreetingKeySchema.parse({
        ...req.body,
        id,
        isActive: req.body.isActive === 'true',
      });

      // Handle file uploads
      const files = req.files as { [fieldname: string]: any[] };
      if (files.musicFile) {
        updateData.musicFileName = files.musicFile[0].originalname;
        updateData.musicFilePath = files.musicFile[0].filename;
      }
      if (files.logo) {
        updateData.logoPath = files.logo[0].filename;
      }

      const updatedKey = await storage.updateGreetingKey(updateData);

      // Regenerate QR code if colors or logo changed
      if (updateData.qrColor || updateData.qrBgColor || updateData.logoPath) {
        try {
          const qrPath = await qrService.generateQR(updatedKey.code, {
            color: updatedKey.qrColor,
            bgColor: updatedKey.qrBgColor,
            logoPath: updatedKey.logoPath,
          });

          await storage.updateGreetingKey({
            id: updatedKey.id,
            qrCodePath: qrPath,
          });
        } catch (qrError) {
          console.error('Error regenerating QR code:', qrError);
        }
      }

      res.json(updatedKey);
    } catch (error) {
      console.error('Error updating key:', error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Lỗi hệ thống' });
      }
    }
  });

  // Delete greeting key
  app.delete('/api/keys/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const existing = await storage.getGreetingKey(id);
      
      if (!existing || existing.createdBy !== req.user.id) {
        return res.status(404).json({ error: 'Key không tồn tại' });
      }

      await storage.deleteGreetingKey(id);

      // Clean up files
      if (existing.musicFilePath) {
        fileService.deleteMusicFile(existing.musicFilePath);
      }
      if (existing.logoPath) {
        fileService.deleteLogoFile(existing.logoPath);
      }
      if (existing.qrCodePath) {
        fileService.deleteQRFile(existing.qrCodePath);
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting key:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  // Download QR code
  app.get('/api/keys/:id/qr/:format', requireAuth, async (req: any, res) => {
    try {
      const { id, format } = req.params;
      const greetingKey = await storage.getGreetingKey(id);
      
      if (!greetingKey || greetingKey.createdBy !== req.user.id) {
        return res.status(404).json({ error: 'Key không tồn tại' });
      }

      if (format === 'png' && greetingKey.qrCodePath) {
        res.download(fileService.getQRPath(greetingKey.qrCodePath));
      } else if (format === 'svg') {
        const svgContent = await qrService.generateQRSVG(greetingKey.code, {
          color: greetingKey.qrColor,
          bgColor: greetingKey.qrBgColor,
        });
        res.setHeader('Content-Type', 'image/svg+xml');
        res.setHeader('Content-Disposition', `attachment; filename="${greetingKey.code}.svg"`);
        res.send(svgContent);
      } else {
        res.status(400).json({ error: 'Invalid format' });
      }
    } catch (error) {
      console.error('Error downloading QR:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  // Get admin statistics
  app.get('/api/admin/stats', requireAuth, async (req: any, res) => {
    try {
      const stats = await storage.getStatistics(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      res.status(500).json({ error: 'Lỗi hệ thống' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
