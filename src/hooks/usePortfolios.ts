import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioApi, servicesApi, clientsApi, galleryApi, storageApi } from '@/lib/api/portfolios';
import type { Portfolio, Service, Client, GalleryImage } from '@/types/portfolio';
import { useToast } from '@/hooks/use-toast';

// Query Keys
export const portfolioKeys = {
  all: ['portfolios'] as const,
  list: (userId: string) => [...portfolioKeys.all, 'list', userId] as const,
  detail: (id: string) => [...portfolioKeys.all, 'detail', id] as const,
  full: (id: string) => [...portfolioKeys.all, 'full', id] as const,
  bySlug: (slug: string) => [...portfolioKeys.all, 'slug', slug] as const,
};

// Fetch all portfolios for a user
export function usePortfolios(userId: string | undefined) {
  return useQuery({
    queryKey: portfolioKeys.list(userId || ''),
    queryFn: () => portfolioApi.getAll(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Fetch single portfolio by ID
export function usePortfolio(id: string | undefined) {
  return useQuery({
    queryKey: portfolioKeys.detail(id || ''),
    queryFn: () => portfolioApi.getById(id!),
    enabled: !!id && id !== 'new',
  });
}

// Fetch portfolio with all related data
export function useFullPortfolio(id: string | undefined) {
  return useQuery({
    queryKey: portfolioKeys.full(id || ''),
    queryFn: () => portfolioApi.getFullPortfolio(id!),
    enabled: !!id && id !== 'new',
  });
}

// Fetch portfolio by slug
export function usePortfolioBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: portfolioKeys.bySlug(slug || ''),
    queryFn: () => portfolioApi.getBySlug(slug!),
    enabled: !!slug,
    retry: false,
  });
}

// Create portfolio mutation
export function useCreatePortfolio() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (portfolio: Omit<Portfolio, 'id' | 'created_at' | 'updated_at'>) =>
      portfolioApi.create(portfolio),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      toast({ title: 'Portfolio created!' });
      return data;
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to create portfolio', description: error.message, variant: 'destructive' });
    },
  });
}

// Update portfolio mutation
export function useUpdatePortfolio() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Portfolio> }) =>
      portfolioApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      queryClient.invalidateQueries({ queryKey: portfolioKeys.detail(variables.id) });
      toast({ title: 'Portfolio saved!' });
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to update portfolio', description: error.message, variant: 'destructive' });
    },
  });
}

// Delete portfolio mutation
export function useDeletePortfolio() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => portfolioApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      toast({ title: 'Portfolio deleted' });
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to delete portfolio', description: error.message, variant: 'destructive' });
    },
  });
}

// Save all portfolio data (portfolio + services + clients + gallery)
export function useSavePortfolioData() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      isNew,
      portfolioId,
      portfolio,
      services,
      clients,
      galleryImages,
    }: {
      isNew: boolean;
      portfolioId?: string;
      portfolio: Partial<Portfolio> & { user_id: string; business_name: string; slug: string };
      services: Partial<Service>[];
      clients: Partial<Client>[];
      galleryImages: Partial<GalleryImage>[];
    }) => {
      let id: string;

      if (isNew || !portfolioId || portfolioId === 'new') {
        const created = await portfolioApi.create(portfolio as Omit<Portfolio, 'id' | 'created_at' | 'updated_at'>);
        id = created.id;
      } else {
        id = portfolioId;
        await portfolioApi.update(id, portfolio);
      }

      // Save related data in parallel
      await Promise.all([
        servicesApi.upsert(id, services),
        clientsApi.upsert(id, clients),
        galleryApi.upsert(id, galleryImages),
      ]);

      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      if (id) {
        queryClient.invalidateQueries({ queryKey: portfolioKeys.full(id) });
      }
      toast({ title: 'Portfolio saved!' });
    },
    onError: (error: Error) => {
      toast({ title: 'Failed to save portfolio', description: error.message, variant: 'destructive' });
    },
  });
}

// Delete service mutation
export function useDeleteService() {
  return useMutation({
    mutationFn: (id: string) => servicesApi.delete(id),
  });
}

// Delete client mutation
export function useDeleteClient() {
  return useMutation({
    mutationFn: (id: string) => clientsApi.delete(id),
  });
}

// Delete gallery image mutation
export function useDeleteGalleryImage() {
  return useMutation({
    mutationFn: (id: string) => galleryApi.delete(id),
  });
}

// Upload image mutation
export function useUploadImage() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ userId, file, folder }: { userId: string; file: File; folder: string }) =>
      storageApi.uploadImage(userId, file, folder),
    onError: () => {
      toast({ title: 'Upload failed', variant: 'destructive' });
    },
  });
}
