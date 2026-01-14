import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAllPortfolios, useAllProfiles, useUserRoles } from '@/hooks/useAdmin';
import { Users, Briefcase, Shield } from 'lucide-react';

export default function AdminStatsCard() {
  const { data: profiles } = useAllProfiles();
  const { data: portfolios } = useAllPortfolios();
  const { data: roles } = useUserRoles();

  const publishedCount = portfolios?.filter(p => p.is_published).length || 0;
  const adminCount = roles?.filter(r => r.role === 'admin').length || 0;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="font-sans text-sm font-bold">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{profiles?.length || 0}</div>
          <p className="text-xs text-muted-foreground">Registered users</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="font-sans text-sm font-bold">Total Portfolios</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{portfolios?.length || 0}</div>
          <p className="text-xs text-muted-foreground">{publishedCount} published</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="font-sans text-sm font-bold">Admins</CardTitle>
          <Shield className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{adminCount}</div>
          <p className="text-xs text-muted-foreground">Users with admin role</p>
        </CardContent>
      </Card>
    </>
  );
}