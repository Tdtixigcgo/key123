import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, Eye, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { AudioPlayer } from "@/components/audio-player";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface GreetingData {
  id: string;
  title: string;
  message: string;
  musicFileName?: string;
  viewCount: number;
}

export default function GreetingPage() {
  const { code } = useParams<{ code: string }>();
  const [, setLocation] = useLocation();

  const { data: greeting, error, isLoading } = useQuery<GreetingData>({
    queryKey: ["/api/greeting", code],
    enabled: !!code,
  });

  const scanMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/greeting/${code}/scan`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/greeting", code] });
    },
  });

  useEffect(() => {
    // Record scan when accessed via QR
    if (code && greeting) {
      scanMutation.mutate();
    }
  }, [code, greeting]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Đang tải lời chúc...</p>
        </div>
      </div>
    );
  }

  if (error || !greeting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Gift className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Key không hợp lệ</h2>
            <p className="text-muted-foreground mb-6">
              Mã key bạn nhập không tồn tại hoặc đã hết hạn. Vui lòng kiểm tra lại.
            </p>
            <Button onClick={() => setLocation("/")} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay lại trang chủ
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <Card className="shadow-2xl border-0 rounded-3xl overflow-hidden bg-gradient-to-br from-pink-50 to-white">
          <CardContent className="p-12 text-center">
            {/* Icon */}
            <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8">
              <Gift className="w-12 h-12 text-primary" />
            </div>

            {/* Title */}
            <h1 className="text-4xl font-bold text-gray-900 mb-8">
              {greeting.title}
            </h1>

            {/* Message */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 mb-8">
              <p className="text-lg leading-relaxed text-gray-700 whitespace-pre-wrap">
                {greeting.message}
              </p>
            </div>

            {/* Audio Player */}
            {greeting.musicFileName && (
              <div className="mb-8">
                <AudioPlayer 
                  src={`/api/music/${greeting.musicFileName}`}
                  filename={greeting.musicFileName}
                />
              </div>
            )}

            {/* View Count */}
            <div className="flex items-center justify-center text-muted-foreground">
              <Eye className="w-4 h-4 mr-2" />
              <span>Lượt xem: {greeting.viewCount}</span>
            </div>

            {/* Back Button */}
            <div className="mt-8">
              <Button 
                variant="outline" 
                onClick={() => setLocation("/")}
                className="px-8"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Quay lại trang chủ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
