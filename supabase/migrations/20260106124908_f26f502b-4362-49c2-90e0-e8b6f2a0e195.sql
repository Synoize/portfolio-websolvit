-- Add more fields to portfolios table for personal and business info
ALTER TABLE public.portfolios 
ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS username TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS youtube_url TEXT,
ADD COLUMN IF NOT EXISTS whatsapp TEXT,
ADD COLUMN IF NOT EXISTS company_size TEXT,
ADD COLUMN IF NOT EXISTS founded_year TEXT,
ADD COLUMN IF NOT EXISTS industry TEXT;

-- Add accent_color for more theme customization
ALTER TABLE public.portfolios 
ADD COLUMN IF NOT EXISTS accent_color TEXT DEFAULT '175 65% 40%';

-- Add price field to services if not exists
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS features TEXT[];

-- Update default primary_color to match new design
UPDATE public.portfolios SET primary_color = '248 38% 25%' WHERE primary_color = '220 90% 50%';