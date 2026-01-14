import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useIsAdmin } from '@/hooks/useAdmin';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Shield, Users, Briefcase, Settings } from 'lucide-react';
import AdminUsersTab from '@/components/admin/AdminUsersTab';
import AdminPortfoliosTab from '@/components/admin/AdminPortfoliosTab';
import AdminRolesTab from '@/components/admin/AdminRolesTab';
import AdminStatsCard from '@/components/admin/AdminStatsCard';
import { app } from '@/assets/assets';

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!adminLoading && isAdmin === false) {
      navigate('/dashboard');
    }
  }, [isAdmin, adminLoading, navigate]);

  if (authLoading || adminLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <img
          src={app.icon}
          alt={app.name}
          className="w-32"
          style={{ animation: "zoomInOut 1.5s infinite ease-in-out" }}
        />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={app.icon} alt={app.name} className='h-10' />
              <div>
                <h1 className="font-sans text-xl font-bold">Admin Panel</h1>
                <p className="text-sm text-muted-foreground">Manage your application</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <AdminStatsCard />
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="portfolios" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Portfolios
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Roles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>User Management</CardTitle>
                <CardDescription>View and manage all registered users</CardDescription>
              </CardHeader>
              <CardContent>
                <AdminUsersTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="portfolios">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Portfolio Management</CardTitle>
                <CardDescription>View and manage all portfolios</CardDescription>
              </CardHeader>
              <CardContent>
                <AdminPortfoliosTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roles">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Role Management</CardTitle>
                <CardDescription>Assign and manage user roles</CardDescription>
              </CardHeader>
              <CardContent>
                <AdminRolesTab />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}