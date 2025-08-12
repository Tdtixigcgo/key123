import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  BarChart3, 
  Key, 
  Eye, 
  QrCode, 
  Music, 
  Plus, 
  Edit, 
  Trash2, 
  Download,
  LogOut,
  UserCircle
} from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { KeyModal } from "@/components/key-modal";
import { QRDownloadModal } from "@/components/qr-download-modal";
import { Footer } from "@/components/footer";
import type { GreetingKey } from "@shared/schema";

const tabs = [
  { id: "overview", label: "Tổng quan", icon: BarChart3 },
  { id: "keys", label: "Quản lý Key", icon: Key },
  { id: "qr-codes", label: "QR Codes", icon: QrCode },
  { id: "statistics", label: "Thống kê", icon: BarChart3 },
];

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState<GreetingKey | null>(null);
  const [editingKey, setEditingKey] = useState<GreetingKey | null>(null);

  const { data: stats } = useQuery<{
    totalKeys: number;
    totalViews: number;
    totalScans: number;
    totalSongsPlayed: number;
  }>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: keys = [] } = useQuery<GreetingKey[]>({
    queryKey: ["/api/keys"],
  });

  const handleCreateKey = () => {
    setEditingKey(null);
    setKeyModalOpen(true);
  };

  const handleEditKey = (key: GreetingKey) => {
    setEditingKey(key);
    setKeyModalOpen(true);
  };

  const handleViewQR = (key: GreetingKey) => {
    setSelectedKey(key);
    setQrModalOpen(true);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-gradient-to-b from-blue-600 to-blue-700 text-white">
          <div className="p-6">
            <div className="text-center mb-8">
              <UserCircle className="w-16 h-16 mx-auto mb-3" />
              <h6 className="font-semibold">{user?.username}</h6>
            </div>

            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? "bg-white/20 text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              
              <Separator className="my-4 bg-blue-500" />
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-blue-100 hover:bg-white/10 hover:text-white transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Đăng xuất</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {activeTab === "overview" && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Tổng quan</h1>
                <Button onClick={handleCreateKey} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Tạo Key mới
                </Button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Key className="w-8 h-8 text-primary mx-auto mb-3" />
                    <h3 className="text-2xl font-bold">{stats?.totalKeys || 0}</h3>
                    <p className="text-muted-foreground">Tổng số Key</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Eye className="w-8 h-8 text-green-500 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold">{stats?.totalViews || 0}</h3>
                    <p className="text-muted-foreground">Lượt xem</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <QrCode className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold">{stats?.totalScans || 0}</h3>
                    <p className="text-muted-foreground">Lượt quét QR</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Music className="w-8 h-8 text-orange-500 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold">{stats?.totalSongsPlayed || 0}</h3>
                    <p className="text-muted-foreground">Bài hát đã phát</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Keys */}
              <Card>
                <CardHeader>
                  <CardTitle>Key gần đây</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3">Mã Key</th>
                          <th className="text-left py-3">Tiêu đề</th>
                          <th className="text-left py-3">Trạng thái</th>
                          <th className="text-left py-3">Lượt xem</th>
                          <th className="text-left py-3">Ngày tạo</th>
                          <th className="text-left py-3">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keys.slice(0, 5).map((key) => (
                          <tr key={key.id} className="border-b">
                            <td className="py-3">
                              <code className="bg-gray-100 px-2 py-1 rounded">{key.code}</code>
                            </td>
                            <td className="py-3">{key.title}</td>
                            <td className="py-3">
                              <Badge variant={key.isActive ? "default" : "secondary"}>
                                {key.isActive ? "Hoạt động" : "Tạm dừng"}
                              </Badge>
                            </td>
                            <td className="py-3">{key.viewCount}</td>
                            <td className="py-3">
                              {format(new Date(key.createdAt), "dd/MM/yyyy", { locale: vi })}
                            </td>
                            <td className="py-3">
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditKey(key)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewQR(key)}
                                >
                                  <QrCode className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "keys" && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Quản lý Key</h1>
                <Button onClick={handleCreateKey} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Tạo Key mới
                </Button>
              </div>

              <Card>
                <CardContent className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3">Mã Key</th>
                          <th className="text-left py-3">Tiêu đề</th>
                          <th className="text-left py-3">Trạng thái</th>
                          <th className="text-left py-3">Lượt xem</th>
                          <th className="text-left py-3">Lượt quét</th>
                          <th className="text-left py-3">Ngày tạo</th>
                          <th className="text-left py-3">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keys.map((key) => (
                          <tr key={key.id} className="border-b">
                            <td className="py-3">
                              <code className="bg-gray-100 px-2 py-1 rounded">{key.code}</code>
                            </td>
                            <td className="py-3">{key.title}</td>
                            <td className="py-3">
                              <Badge variant={key.isActive ? "default" : "secondary"}>
                                {key.isActive ? "Hoạt động" : "Tạm dừng"}
                              </Badge>
                            </td>
                            <td className="py-3">{key.viewCount}</td>
                            <td className="py-3">{key.scanCount}</td>
                            <td className="py-3">
                              {format(new Date(key.createdAt), "dd/MM/yyyy", { locale: vi })}
                            </td>
                            <td className="py-3">
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditKey(key)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewQR(key)}
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>

      <KeyModal 
        open={keyModalOpen} 
        onOpenChange={setKeyModalOpen}
        editingKey={editingKey}
      />
      
      <QRDownloadModal 
        open={qrModalOpen} 
        onOpenChange={setQrModalOpen}
        greetingKey={selectedKey}
      />
      
      <Footer />
    </div>
  );
}
