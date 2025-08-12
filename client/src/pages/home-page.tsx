import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Search, Heart, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Footer } from "@/components/footer";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [key, setKey] = useState("");
  const { toast } = useToast();

  const { data: stats } = useQuery<{ totalScans: number }>({
    queryKey: ["/api/stats"],
  });

  const handleKeySubmit = () => {
    if (!key.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập mã key",
        variant: "destructive",
      });
      return;
    }

    const cleanKey = key.trim().toUpperCase();
    setLocation(`/g/${cleanKey}`);
  };



  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleKeySubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-blue-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-primary">Lời chúc QR</span>
            </div>
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/auth")}
            >
              Quản trị
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-primary mb-4 flex items-center justify-center">
              <Heart className="w-12 h-12 mr-4" />
              Nhận Lời Chúc
            </h1>
            <p className="text-lg text-muted-foreground">
              Nhập mã hoặc quét QR để xem lời chúc dành riêng cho bạn
            </p>
          </div>

          {/* Key Input Card */}
          <Card className="shadow-xl border-0 rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-blue-500/10 pb-8">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <Label htmlFor="keyInput" className="text-lg font-semibold">
                    Nhập mã lời chúc:
                  </Label>
                  <Input
                    id="keyInput"
                    type="text"
                    placeholder="ABCD-1234"
                    value={key}
                    onChange={(e) => setKey(e.target.value.toUpperCase())}
                    onKeyDown={handleKeyDown}
                    className="mt-3 text-2xl text-center tracking-wider h-16 border-2 border-primary/30 rounded-xl focus:border-primary"
                    maxLength={9}
                  />
                </div>

                <Button 
                  onClick={handleKeySubmit}
                  className="w-full h-14 text-lg bg-primary hover:bg-primary/90 rounded-xl"
                  size="lg"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Xem lời chúc
                </Button>


              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          {stats && (
            <div className="text-center mt-8">
              <div className="inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
                <Users className="w-5 h-5 text-primary mr-2" />
                <span className="text-muted-foreground">
                  Đã có <strong className="text-primary">{stats.totalScans.toLocaleString()}</strong> lượt xem lời chúc hôm nay
                </span>
              </div>
            </div>
          )}
        </div>
      </div>


      
      <Footer />
    </div>
  );
}
