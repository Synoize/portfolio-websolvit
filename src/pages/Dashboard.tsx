import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, ExternalLink, Edit, Trash2, Eye, LogOut, Briefcase, Copy } from 'lucide-react';
import type { Portfolio } from '@/types/portfolio';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, signOut, loading } = useAuth();
  const { toast } = useToast();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPortfolios();
    }
  }, [user]);

  const fetchPortfolios = async () => {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to load portfolios',
        variant: 'destructive',
      });
    } else {
      setPortfolios(data || []);
    }
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this portfolio?')) return;

    const { error } = await supabase.from('portfolios').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete portfolio',
        variant: 'destructive',
      });
    } else {
      toast({ title: 'Portfolio deleted' });
      fetchPortfolios();
    }
  };

  const copyShareLink = (slug: string) => {
    const link = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(link);
    toast({ title: 'Link copied to clipboard!' });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      {/* Header */}
      <header className="border-b border-border bg-background">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">PortfolioGen</h1>
              <p className="text-sm text-muted-foreground">Dashboard</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Your Portfolios</h2>
            <p className="text-muted-foreground">Create and manage your business portfolios</p>
          </div>
          <Button onClick={() => navigate('/portfolio/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Create Portfolio
          </Button>
        </div>

        {portfolios.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 rounded-full bg-secondary p-4">
                <Briefcase className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 font-display text-xl font-semibold">No portfolios yet</h3>
              <p className="mb-6 text-center text-muted-foreground">
                Create your first portfolio to showcase your business
              </p>
              <Button onClick={() => navigate('/portfolio/new')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Portfolio
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {portfolios.map((portfolio) => (
              <Card key={portfolio.id} className="group overflow-hidden transition-shadow hover:shadow-lg">
                <div className="aspect-video bg-secondary relative">
                  {portfolio.cover_image_url ? (
                    <img
                      src={portfolio.cover_image_url}
                      alt={portfolio.business_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Briefcase className="h-12 w-12 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="absolute right-2 top-2">
                    <Badge variant={portfolio.is_published ? 'default' : 'secondary'}>
                      {portfolio.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="line-clamp-1">{portfolio.business_name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {portfolio.tagline || 'No tagline set'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 text-sm text-muted-foreground">
                    Theme: <span className="capitalize">{portfolio.theme}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => navigate(`/portfolio/${portfolio.id}/edit`)}>
                      <Edit className="mr-1 h-3 w-3" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => navigate(`/p/${portfolio.slug}`)}>
                      <Eye className="mr-1 h-3 w-3" />
                      Preview
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => copyShareLink(portfolio.slug)}>
                      <Copy className="mr-1 h-3 w-3" />
                      Share
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => navigate(`/portfolio/${portfolio.id}/download`)}>
                      <ExternalLink className="mr-1 h-3 w-3" />
                      Export
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(portfolio.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
