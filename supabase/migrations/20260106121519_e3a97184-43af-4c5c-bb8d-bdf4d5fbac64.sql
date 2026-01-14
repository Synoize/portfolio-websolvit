-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create portfolios table
CREATE TABLE public.portfolios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  logo_url TEXT,
  cover_image_url TEXT,
  access_key: TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  website TEXT,
  facebook_url TEXT,
  twitter_url TEXT,
  instagram_url TEXT,
  linkedin_url TEXT,
  theme TEXT NOT NULL DEFAULT 'modern',
  primary_color TEXT DEFAULT '220 90% 50%',
  secondary_color TEXT DEFAULT '220 20% 95%',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create services table
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES public.portfolios ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price TEXT,
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clients table
CREATE TABLE public.clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES public.portfolios ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  testimonial TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create gallery images table
CREATE TABLE public.gallery_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  portfolio_id UUID NOT NULL REFERENCES public.portfolios ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Portfolios policies (owners can CRUD, public can view published)
CREATE POLICY "Users can view their own portfolios" ON public.portfolios FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Anyone can view published portfolios" ON public.portfolios FOR SELECT USING (is_published = true);
CREATE POLICY "Users can create their own portfolios" ON public.portfolios FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own portfolios" ON public.portfolios FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own portfolios" ON public.portfolios FOR DELETE USING (auth.uid() = user_id);

-- Services policies
CREATE POLICY "Users can view services of their portfolios" ON public.services FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = services.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Anyone can view services of published portfolios" ON public.services FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = services.portfolio_id AND portfolios.is_published = true)
);
CREATE POLICY "Users can create services for their portfolios" ON public.services FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = services.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can update services of their portfolios" ON public.services FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = services.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can delete services of their portfolios" ON public.services FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = services.portfolio_id AND portfolios.user_id = auth.uid())
);

-- Clients policies
CREATE POLICY "Users can view clients of their portfolios" ON public.clients FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = clients.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Anyone can view clients of published portfolios" ON public.clients FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = clients.portfolio_id AND portfolios.is_published = true)
);
CREATE POLICY "Users can create clients for their portfolios" ON public.clients FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = clients.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can update clients of their portfolios" ON public.clients FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = clients.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can delete clients of their portfolios" ON public.clients FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = clients.portfolio_id AND portfolios.user_id = auth.uid())
);

-- Gallery images policies
CREATE POLICY "Users can view gallery of their portfolios" ON public.gallery_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = gallery_images.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Anyone can view gallery of published portfolios" ON public.gallery_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = gallery_images.portfolio_id AND portfolios.is_published = true)
);
CREATE POLICY "Users can create gallery images for their portfolios" ON public.gallery_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = gallery_images.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can update gallery of their portfolios" ON public.gallery_images FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = gallery_images.portfolio_id AND portfolios.user_id = auth.uid())
);
CREATE POLICY "Users can delete gallery of their portfolios" ON public.gallery_images FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.portfolios WHERE portfolios.id = gallery_images.portfolio_id AND portfolios.user_id = auth.uid())
);

-- Create storage bucket for portfolio images
INSERT INTO storage.buckets (id, name, public) VALUES ('portfolio-images', 'portfolio-images', true);

-- Storage policies
CREATE POLICY "Users can upload their own images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'portfolio-images' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can update their own images" ON storage.objects FOR UPDATE USING (
  bucket_id = 'portfolio-images' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can delete their own images" ON storage.objects FOR DELETE USING (
  bucket_id = 'portfolio-images' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Anyone can view portfolio images" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-images');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_portfolios_updated_at BEFORE UPDATE ON public.portfolios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, full_name, phone)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'username',
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'phone'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user creation
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();