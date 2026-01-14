import { useAllPortfolios, useDeletePortfolioAdmin, useTogglePortfolioPublish } from '@/hooks/useAdmin';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Loader2, Trash2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function AdminPortfoliosTab() {
  const { data: portfolios, isLoading } = useAllPortfolios();
  const deletePortfolio = useDeletePortfolioAdmin();
  const togglePublish = useTogglePortfolioPublish();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!portfolios || portfolios.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No portfolios found
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Business Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Theme</TableHead>
            <TableHead>Published</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {portfolios.map((portfolio) => (
            <TableRow key={portfolio.id}>
              <TableCell className="font-medium">{portfolio.business_name}</TableCell>
              <TableCell>
                <Badge variant="outline">{portfolio.slug}</Badge>
              </TableCell>
              <TableCell>
                <Badge>{portfolio.theme}</Badge>
              </TableCell>
              <TableCell>
                <Switch
                  checked={portfolio.is_published}
                  onCheckedChange={(checked) =>
                    togglePublish.mutate({ portfolioId: portfolio.id, isPublished: checked })
                  }
                />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {format(new Date(portfolio.created_at), 'MMM d, yyyy')}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {portfolio.is_published && (
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                    >
                      <a href={`/p/${portfolio.slug}`} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Portfolio</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{portfolio.business_name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deletePortfolio.mutate(portfolio.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}