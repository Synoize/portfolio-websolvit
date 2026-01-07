import { supabase } from '@/integrations/supabase/client';
import type { Portfolio, Service, Client, GalleryImage, PortfolioData } from '@/types/portfolio';

// Portfolio API
export const portfolioApi = {
  // Fetch all portfolios for a user
  async getAll(userId: string): Promise<Portfolio[]> {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as Portfolio[];
  },

  // Fetch single portfolio by ID
  async getById(id: string): Promise<Portfolio> {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);
    return data as Portfolio;
  },

  // Fetch portfolio by slug with all related data
  async getBySlug(slug: string): Promise<PortfolioData> {
    const { data: portfolioData, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw new Error('Portfolio not found');

    const [servicesRes, clientsRes, galleryRes] = await Promise.all([
      supabase.from('services').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
      supabase.from('clients').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
      supabase.from('gallery_images').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
    ]);

    return {
      ...portfolioData,
      services: servicesRes.data || [],
      clients: clientsRes.data || [],
      gallery_images: galleryRes.data || [],
    } as PortfolioData;
  },

  // Fetch portfolio with all related data
  async getFullPortfolio(id: string): Promise<{ portfolio: Portfolio; services: Service[]; clients: Client[]; galleryImages: GalleryImage[] }> {
    const [portfolioRes, servicesRes, clientsRes, galleryRes] = await Promise.all([
      supabase.from('portfolios').select('*').eq('id', id).single(),
      supabase.from('services').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('clients').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('gallery_images').select('*').eq('portfolio_id', id).order('sort_order'),
    ]);

    if (portfolioRes.error) throw new Error(portfolioRes.error.message);

    return {
      portfolio: portfolioRes.data as Portfolio,
      services: (servicesRes.data || []) as Service[],
      clients: (clientsRes.data || []) as Client[],
      galleryImages: (galleryRes.data || []) as GalleryImage[],
    };
  },

  // Create portfolio
  async create(portfolio: Omit<Portfolio, 'id' | 'created_at' | 'updated_at'>): Promise<Portfolio> {
    const { data, error } = await supabase
      .from('portfolios')
      .insert(portfolio)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Portfolio;
  },

  // Update portfolio
  async update(id: string, portfolio: Partial<Portfolio>): Promise<Portfolio> {
    const { data, error } = await supabase
      .from('portfolios')
      .update(portfolio)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Portfolio;
  },

  // Delete portfolio
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('portfolios').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

// Services API
export const servicesApi = {
  async upsert(portfolioId: string, services: Partial<Service>[]): Promise<void> {
    const toUpdate = services.filter(s => s.id && s.title);
    const toInsert = services.filter(s => !s.id && s.title);

    const updatePromises = toUpdate.map(service =>
      supabase.from('services').update({
        title: service.title!,
        description: service.description,
        price: service.price,
        icon: service.icon,
        features: service.features,
        sort_order: service.sort_order || 0,
      }).eq('id', service.id!).then(res => { if (res.error) throw res.error; })
    );

    const insertPromise = toInsert.length > 0
      ? supabase.from('services').insert(
          toInsert.map(s => ({
            portfolio_id: portfolioId,
            title: s.title!,
            description: s.description,
            price: s.price,
            icon: s.icon,
            features: s.features,
            sort_order: s.sort_order || 0,
          }))
        ).then(res => { if (res.error) throw res.error; })
      : Promise.resolve();

    await Promise.all([...updatePromises, insertPromise]);
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

// Clients API
export const clientsApi = {
  async upsert(portfolioId: string, clients: Partial<Client>[]): Promise<void> {
    const toUpdate = clients.filter(c => c.id && c.name);
    const toInsert = clients.filter(c => !c.id && c.name);

    const updatePromises = toUpdate.map(client =>
      supabase.from('clients').update({
        name: client.name!,
        logo_url: client.logo_url,
        website_url: client.website_url,
        testimonial: client.testimonial,
        sort_order: client.sort_order || 0,
      }).eq('id', client.id!).then(res => { if (res.error) throw res.error; })
    );

    const insertPromise = toInsert.length > 0
      ? supabase.from('clients').insert(
          toInsert.map(c => ({
            portfolio_id: portfolioId,
            name: c.name!,
            logo_url: c.logo_url,
            website_url: c.website_url,
            testimonial: c.testimonial,
            sort_order: c.sort_order || 0,
          }))
        ).then(res => { if (res.error) throw res.error; })
      : Promise.resolve();

    await Promise.all([...updatePromises, insertPromise]);
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

// Gallery API
export const galleryApi = {
  async upsert(portfolioId: string, images: Partial<GalleryImage>[]): Promise<void> {
    const toUpdate = images.filter(i => i.id && i.image_url);
    const toInsert = images.filter(i => !i.id && i.image_url);

    const updatePromises = toUpdate.map(image =>
      supabase.from('gallery_images').update({
        image_url: image.image_url!,
        title: image.title,
        description: image.description,
        sort_order: image.sort_order || 0,
      }).eq('id', image.id!).then(res => { if (res.error) throw res.error; })
    );

    const insertPromise = toInsert.length > 0
      ? supabase.from('gallery_images').insert(
          toInsert.map(i => ({
            portfolio_id: portfolioId,
            image_url: i.image_url!,
            title: i.title,
            description: i.description,
            sort_order: i.sort_order || 0,
          }))
        ).then(res => { if (res.error) throw res.error; })
      : Promise.resolve();

    await Promise.all([...updatePromises, insertPromise]);
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('gallery_images').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};

// Storage API
export const storageApi = {
  async uploadImage(userId: string, file: File, folder: string): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${folder}/${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(fileName, file);

    if (error) throw new Error('Upload failed');

    const { data } = supabase.storage.from('portfolio-images').getPublicUrl(fileName);
    return data.publicUrl;
  },
};
