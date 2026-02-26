
-- Add new columns to blogs table to match pages
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS og_image TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS meta_keyword TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS module TEXT NOT NULL DEFAULT 'all';
