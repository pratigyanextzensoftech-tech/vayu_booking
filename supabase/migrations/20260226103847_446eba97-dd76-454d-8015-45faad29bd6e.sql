
-- Create blog sub categories table
CREATE TABLE public.blog_sub_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  category_id UUID REFERENCES public.blog_categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.blog_sub_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view sub categories" ON public.blog_sub_categories FOR SELECT USING (true);
CREATE POLICY "Admins/editors can manage sub categories" ON public.blog_sub_categories FOR ALL USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'editor'::app_role));

-- Add missing columns to blogs table
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS sub_category_id UUID REFERENCES public.blog_sub_categories(id) ON DELETE SET NULL;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS added_by TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS short_description TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS long_description TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS sub_title TEXT;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;
