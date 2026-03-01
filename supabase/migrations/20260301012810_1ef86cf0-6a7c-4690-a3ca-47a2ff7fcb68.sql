
-- Update RLS policy to allow public viewing of both 'published' and 'active' pages
DROP POLICY IF EXISTS "Public can view published pages" ON public.pages;
CREATE POLICY "Public can view published pages"
ON public.pages
FOR SELECT
USING (status IN ('published', 'active'));
