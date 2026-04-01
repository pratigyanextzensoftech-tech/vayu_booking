
-- Fix 1: Restrict signature_forms SELECT to admin only
DROP POLICY IF EXISTS "Authenticated users can view signature forms" ON public.signature_forms;
DROP POLICY IF EXISTS "Public can verify by reference number" ON public.signature_forms;

CREATE POLICY "Only admins can view signature forms"
  ON public.signature_forms FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix 2: Restrict UPDATE to admin only
DROP POLICY IF EXISTS "Authenticated users can update signature forms" ON public.signature_forms;

CREATE POLICY "Only admins can update signature forms"
  ON public.signature_forms FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix 3: Restrict DELETE to admin only
DROP POLICY IF EXISTS "Authenticated users can delete signature forms" ON public.signature_forms;

CREATE POLICY "Only admins can delete signature forms"
  ON public.signature_forms FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
