
-- Create storage bucket for page images
INSERT INTO storage.buckets (id, name, public) VALUES ('page-assets', 'page-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload
CREATE POLICY "Auth users can upload page assets"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'page-assets' AND auth.role() = 'authenticated');

-- Allow public read
CREATE POLICY "Public can view page assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'page-assets');

-- Allow authenticated users to update/delete their uploads
CREATE POLICY "Auth users can manage page assets"
ON storage.objects FOR ALL
USING (bucket_id = 'page-assets' AND auth.role() = 'authenticated');
