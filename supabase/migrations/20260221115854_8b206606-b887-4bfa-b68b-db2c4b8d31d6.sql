CREATE POLICY "Public can verify by reference number"
ON public.signature_forms
FOR SELECT
USING (true);