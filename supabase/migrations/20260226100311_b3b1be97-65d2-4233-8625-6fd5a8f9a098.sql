
-- Add new columns to pages table
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS og_image TEXT;
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS meta_keyword TEXT;
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS module TEXT NOT NULL DEFAULT 'all';

-- Create storage bucket for page images
INSERT INTO storage.buckets (id, name, public) VALUES ('page-images', 'page-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for page images
CREATE POLICY "Authenticated users can upload page images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'page-images' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update page images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'page-images' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete page images"
ON storage.objects FOR DELETE
USING (bucket_id = 'page-images' AND auth.role() = 'authenticated');

CREATE POLICY "Anyone can view page images"
ON storage.objects FOR SELECT
USING (bucket_id = 'page-images');
