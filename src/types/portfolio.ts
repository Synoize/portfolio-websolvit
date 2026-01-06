export interface Portfolio {
  id: string;
  user_id: string;
  slug: string;
  business_name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  theme: string;
  primary_color: string | null;
  secondary_color: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  portfolio_id: string;
  title: string;
  description: string | null;
  price: string | null;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface Client {
  id: string;
  portfolio_id: string;
  name: string;
  logo_url: string | null;
  website_url: string | null;
  testimonial: string | null;
  sort_order: number;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  portfolio_id: string;
  image_url: string;
  title: string | null;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface PortfolioData extends Portfolio {
  services: Service[];
  clients: Client[];
  gallery_images: GalleryImage[];
}

export type ThemeType = 'modern' | 'elegant' | 'minimal';
