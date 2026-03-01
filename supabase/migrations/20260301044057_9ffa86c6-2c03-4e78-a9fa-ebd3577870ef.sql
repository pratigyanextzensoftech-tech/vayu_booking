
-- Drop the restrictive public SELECT policy and recreate it to allow both published and active
DROP POLICY IF EXISTS "Public can view published blogs" ON public.blogs;

CREATE POLICY "Public can view published blogs"
  ON public.blogs
  FOR SELECT
  USING (status IN ('published', 'active'));
