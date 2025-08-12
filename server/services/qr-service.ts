import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';

interface QROptions {
  color?: string;
  bgColor?: string;
  logoPath?: string;
}

class QRService {
  private uploadsDir = path.resolve('uploads/qr');

  constructor() {
    this.ensureQRDir();
  }

  private ensureQRDir() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async generateQR(code: string, options: QROptions = {}): Promise<string> {
    const baseUrl = process.env.REPLIT_DOMAINS 
      ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
      : 'http://localhost:5000';
    
    const url = `${baseUrl}/g/${code}`;
    const filename = `${code}-${Date.now()}.png`;
    const filePath = path.join(this.uploadsDir, filename);

    const qrOptions = {
      color: {
        dark: options.color || '#E91E63',
        light: options.bgColor || '#FFFFFF',
      },
      width: 400,
      margin: 2,
      errorCorrectionLevel: 'M' as const,
    };

    await QRCode.toFile(filePath, url, qrOptions);
    return filename;
  }

  async generateQRSVG(code: string, options: QROptions = {}): Promise<string> {
    const baseUrl = process.env.REPLIT_DOMAINS 
      ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
      : 'http://localhost:5000';
    
    const url = `${baseUrl}/g/${code}`;

    const qrOptions = {
      color: {
        dark: options.color || '#E91E63',
        light: options.bgColor || '#FFFFFF',
      },
      width: 400,
      margin: 2,
      errorCorrectionLevel: 'M' as const,
    };

    return await QRCode.toString(url, { ...qrOptions, type: 'svg' });
  }

  getQRPath(filename: string): string {
    return path.join(this.uploadsDir, filename);
  }

  deleteQR(filename: string): void {
    try {
      const filePath = path.join(this.uploadsDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Error deleting QR file:', error);
    }
  }
}

export const qrService = new QRService();
