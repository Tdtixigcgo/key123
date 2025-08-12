import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Image, FileImage } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { GreetingKey } from "@shared/schema";

interface QRDownloadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  greetingKey: GreetingKey | null;
}

export function QRDownloadModal({ open, onOpenChange, greetingKey }: QRDownloadModalProps) {
  const { toast } = useToast();

  const downloadQR = async (format: 'png' | 'svg') => {
    if (!greetingKey) return;

    try {
      const response = await fetch(`/api/keys/${greetingKey.id}/qr/${format}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to download QR code');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${greetingKey.code}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Thành công",
        description: `QR code đã được tải xuống dạng ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể tải xuống QR code",
        variant: "destructive",
      });
    }
  };

  if (!greetingKey) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Download className="w-5 h-5 mr-2 text-primary" />
            Tải QR Code
          </DialogTitle>
        </DialogHeader>

        <div className="text-center space-y-6">
          {/* QR Preview */}
          <Card>
            <CardContent className="p-8">
              <div 
                className="aspect-square border-2 border-dashed rounded-lg flex items-center justify-center"
                style={{ borderColor: greetingKey.qrColor || '#E91E63' }}
              >
                <div className="text-center">
                  <div 
                    className="w-32 h-32 mx-auto mb-4 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: greetingKey.qrBgColor || '#FFFFFF' }}
                  >
                    <div 
                      className="text-6xl"
                      style={{ color: greetingKey.qrColor || '#E91E63' }}
                    >
                      ⬛
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">QR Code Preview</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div>
            <p className="text-muted-foreground mb-4">
              Key: <strong className="font-mono text-primary">{greetingKey.code}</strong>
            </p>

            <div className="space-y-3">
              <Button 
                onClick={() => downloadQR('png')}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
              >
                <Image className="w-5 h-5 mr-2" />
                Tải PNG
              </Button>
              
              <Button 
                onClick={() => downloadQR('svg')}
                variant="outline"
                className="w-full"
                size="lg"
              >
                <FileImage className="w-5 h-5 mr-2" />
                Tải SVG
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
