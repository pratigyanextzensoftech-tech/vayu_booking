
-- Create audit log table for signature forms
CREATE TABLE public.signature_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  signature_form_id UUID REFERENCES public.signature_forms(id) ON DELETE CASCADE,
  reference_number TEXT,
  event_type TEXT NOT NULL,
  event_description TEXT NOT NULL,
  ip_address TEXT,
  browser_info TEXT,
  device_info TEXT,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.signature_audit_logs ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form submissions)
CREATE POLICY "Allow anonymous insert audit logs"
ON public.signature_audit_logs
FOR INSERT
WITH CHECK (true);

-- Only authenticated admin users can read audit logs
CREATE POLICY "Admins can read audit logs"
ON public.signature_audit_logs
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'admin'
  )
);

-- Index for fast lookups
CREATE INDEX idx_audit_logs_form_id ON public.signature_audit_logs(signature_form_id);
CREATE INDEX idx_audit_logs_reference ON public.signature_audit_logs(reference_number);
