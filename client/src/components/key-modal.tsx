import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { QrCode, Save, Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { GreetingKey } from "@shared/schema";

interface KeyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingKey?: GreetingKey | null;
}

export function KeyModal({ open, onOpenChange, editingKey }: KeyModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    isActive: true,
    qrColor: "#E91E63",
    qrBgColor: "#FFFFFF",
  });
  
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    if (editingKey) {
      setFormData({
        title: editingKey.title,
        message: editingKey.message,
        isActive: editingKey.isActive,
        qrColor: editingKey.qrColor || "#E91E63",
        qrBgColor: editingKey.qrBgColor || "#FFFFFF",
      });
    } else {
      setFormData({
        title: "",
        message: "",
        isActive: true,
        qrColor: "#E91E63",
        qrBgColor: "#FFFFFF",
      });
    }
    setMusicFile(null);
    setLogoFile(null);
  }, [editingKey, open]);

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await fetch("/api/keys", {
        method: "POST",
        body: data,
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create key");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Thành công",
        description: "Key đã được tạo thành công",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await fetch(`/api/keys/${editingKey!.id}`, {
        method: "PUT",
        body: data,
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update key");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Thành công",
        description: "Key đã được cập nhật thành công",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Lỗi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập đầy đủ tiêu đề và nội dung lời chúc",
        variant: "destructive",
      });
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("message", formData.message);
    data.append("isActive", formData.isActive.toString());
    data.append("qrColor", formData.qrColor);
    data.append("qrBgColor", formData.qrBgColor);

    if (musicFile) {
      data.append("musicFile", musicFile);
    }
    if (logoFile) {
      data.append("logo", logoFile);
    }

    if (editingKey) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleMusicFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "audio/mpeg") {
        toast({
          title: "Lỗi",
          description: "Chỉ hỗ trợ file MP3",
          variant: "destructive",
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Lỗi",
          description: "File nhạc quá lớn (tối đa 10MB)",
          variant: "destructive",
        });
        return;
      }
      setMusicFile(file);
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Lỗi",
          description: "Chỉ hỗ trợ file hình ảnh",
          variant: "destructive",
        });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "Lỗi",
          description: "File logo quá lớn (tối đa 2MB)",
          variant: "destructive",
        });
        return;
      }
      setLogoFile(file);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl">
            <QrCode className="w-6 h-6 mr-2 text-primary" />
            {editingKey ? "Chỉnh sửa Key" : "Tạo Key mới"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title" className="text-base font-semibold">
                Tiêu đề
              </Label>
              <Input
                id="title"
                placeholder="VD: Chúc mừng sinh nhật"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="message" className="text-base font-semibold">
                Nội dung lời chúc
              </Label>
              <Textarea
                id="message"
                placeholder="Nhập nội dung lời chúc của bạn..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={6}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Có thể sử dụng emoji: 🎉🎂🎁💕
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Switch
                id="status"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label htmlFor="status" className="text-base font-semibold">
                Kích hoạt key này
              </Label>
            </div>

            <div>
              <Label htmlFor="music" className="text-base font-semibold">
                Tải nhạc nền (MP3)
              </Label>
              <div className="mt-2">
                <Input
                  id="music"
                  type="file"
                  accept=".mp3"
                  onChange={handleMusicFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("music")?.click()}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {musicFile ? musicFile.name : "Chọn file MP3"}
                </Button>
                {musicFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setMusicFile(null)}
                    className="mt-2"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Xóa
                  </Button>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">Tối đa 10MB</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">Preview QR Code</Label>
              <Card className="mt-2">
                <CardContent className="p-8">
                  <div 
                    className="aspect-square border-2 border-dashed rounded-lg flex items-center justify-center"
                    style={{ borderColor: formData.qrColor }}
                  >
                    <div className="text-center text-muted-foreground">
                      <QrCode className="w-16 h-16 mx-auto mb-2" style={{ color: formData.qrColor }} />
                      <p>QR sẽ hiển thị ở đây</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Label className="text-base font-semibold">Tùy chỉnh QR Code</Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <Label htmlFor="qrColor" className="text-sm">Màu chủ đạo</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <input
                      id="qrColor"
                      type="color"
                      value={formData.qrColor}
                      onChange={(e) => setFormData({ ...formData, qrColor: e.target.value })}
                      className="w-12 h-10 rounded border border-input"
                    />
                    <Input
                      value={formData.qrColor}
                      onChange={(e) => setFormData({ ...formData, qrColor: e.target.value })}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="qrBgColor" className="text-sm">Màu nền</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <input
                      id="qrBgColor"
                      type="color"
                      value={formData.qrBgColor}
                      onChange={(e) => setFormData({ ...formData, qrBgColor: e.target.value })}
                      className="w-12 h-10 rounded border border-input"
                    />
                    <Input
                      value={formData.qrBgColor}
                      onChange={(e) => setFormData({ ...formData, qrBgColor: e.target.value })}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="logo" className="text-base font-semibold">
                Logo (tùy chọn)
              </Label>
              <div className="mt-2">
                <Input
                  id="logo"
                  type="file"
                  accept=".png,.jpg,.jpeg,.svg"
                  onChange={handleLogoFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("logo")?.click()}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {logoFile ? logoFile.name : "Chọn logo"}
                </Button>
                {logoFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setLogoFile(null)}
                    className="mt-2"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Xóa
                  </Button>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">PNG, JPG, SVG - Tối đa 2MB</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                {editingKey ? "Đang cập nhật..." : "Đang tạo..."}
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {editingKey ? "Cập nhật Key" : "Lưu Key"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
