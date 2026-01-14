-- Add access_key column to portfolios table
ALTER TABLE public.portfolios
ADD COLUMN access_key text UNIQUE;