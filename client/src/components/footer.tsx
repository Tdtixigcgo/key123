import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-6 mt-12">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Heart className="w-5 h-5 text-primary" />
            <span className="font-semibold text-gray-700">Lời chúc QR</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 Ng Chien Thang. Bảo lưu mọi quyền.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Hệ thống quản lý lời chúc với mã QR - Phiên bản 1.0
          </p>
        </div>
      </div>
    </footer>
  );
}