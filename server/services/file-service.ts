import path from 'path';
import fs from 'fs';

class FileService {
  private uploadsDir = path.resolve('uploads');
  private musicDir = path.join(this.uploadsDir, 'music');
  private logoDir = path.join(this.uploadsDir, 'logos');
  private qrDir = path.join(this.uploadsDir, 'qr');

  async ensureUploadsDir() {
    const dirs = [this.uploadsDir, this.musicDir, this.logoDir, this.qrDir];
    
    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  getMusicPath(filename: string): string {
    return path.join(this.musicDir, filename);
  }

  getLogoPath(filename: string): string {
    return path.join(this.logoDir, filename);
  }

  getQRPath(filename: string): string {
    return path.join(this.qrDir, filename);
  }

  deleteMusicFile(filename: string): void {
    this.deleteFile(path.join(this.musicDir, filename));
  }

  deleteLogoFile(filename: string): void {
    this.deleteFile(path.join(this.logoDir, filename));
  }

  deleteQRFile(filename: string): void {
    this.deleteFile(path.join(this.qrDir, filename));
  }

  private deleteFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  }
}

export const fileService = new FileService();
