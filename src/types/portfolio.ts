export interface Portfolio {
  id: string;
  user_id: string;
  slug: string;
  business_name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  hero_image_url: string | null;
  full_name: string | null;
  username: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  whatsapp: string | null;
  company_size: string | null;
  founded_year: string | null;
  industry: string | null;
  theme: string;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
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
  features: string[] | null;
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

// 10+ Theme Types
export type ThemeType = 
  | 'modern' 
  | 'elegant' 
  | 'minimal' 
  | 'bold' 
  | 'creative' 
  | 'corporate' 
  | 'dark' 
  | 'nature' 
  | 'tech' 
  | 'vintage' 
  | 'luxury' 
  | 'playful';

export const THEMES: { id: ThemeType; name: string; description: string; colors: { primary: string; secondary: string; accent: string } }[] = [
  { id: 'modern', name: 'Modern', description: 'Clean and professional', colors: { primary: '248 38% 25%', secondary: '240 4% 96%', accent: '175 65% 40%' } },
  { id: 'elegant', name: 'Elegant', description: 'Sophisticated and refined', colors: { primary: '30 20% 20%', secondary: '40 30% 95%', accent: '38 70% 50%' } },
  { id: 'minimal', name: 'Minimal', description: 'Simple and focused', colors: { primary: '0 0% 10%', secondary: '0 0% 98%', accent: '0 0% 50%' } },
  { id: 'bold', name: 'Bold', description: 'Strong and impactful', colors: { primary: '0 72% 50%', secondary: '0 0% 95%', accent: '45 100% 50%' } },
  { id: 'creative', name: 'Creative', description: 'Artistic and unique', colors: { primary: '280 70% 50%', secondary: '60 100% 97%', accent: '180 70% 45%' } },
  { id: 'corporate', name: 'Corporate', description: 'Business professional', colors: { primary: '210 70% 35%', secondary: '210 20% 96%', accent: '200 70% 45%' } },
  { id: 'dark', name: 'Dark', description: 'Sleek dark mode', colors: { primary: '220 20% 15%', secondary: '220 20% 20%', accent: '175 70% 45%' } },
  { id: 'nature', name: 'Nature', description: 'Organic and earthy', colors: { primary: '140 40% 30%', secondary: '80 30% 95%', accent: '35 80% 50%' } },
  { id: 'tech', name: 'Tech', description: 'Futuristic and digital', colors: { primary: '250 80% 55%', secondary: '250 30% 95%', accent: '180 100% 50%' } },
  { id: 'vintage', name: 'Vintage', description: 'Classic and timeless', colors: { primary: '25 40% 35%', secondary: '40 30% 92%', accent: '15 60% 50%' } },
  { id: 'luxury', name: 'Luxury', description: 'Premium and exclusive', colors: { primary: '0 0% 10%', secondary: '45 30% 95%', accent: '45 80% 45%' } },
  { id: 'playful', name: 'Playful', description: 'Fun and energetic', colors: { primary: '330 80% 55%', secondary: '60 100% 97%', accent: '180 80% 50%' } },
];
