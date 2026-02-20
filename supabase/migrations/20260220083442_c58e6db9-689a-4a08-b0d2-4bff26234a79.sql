
-- Create signature_forms table
CREATE TABLE public.signature_forms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),

  -- Personal details
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  nationality TEXT NOT NULL,
  address TEXT NOT NULL,

  -- Travel details
  travel_type TEXT NOT NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  departure_date DATE NOT NULL,
  return_date DATE,
  num_travelers INTEGER NOT NULL DEFAULT 1,
  notes TEXT,

  -- Declaration
  terms_agreed BOOLEAN NOT NULL DEFAULT false,

  -- Signature
  signature_image TEXT NOT NULL,  -- base64 PNG

  -- Metadata
  ip_address TEXT,
  status TEXT NOT NULL DEFAULT 'new',  -- new / reviewed / approved

  CONSTRAINT status_check CHECK (status IN ('new', 'reviewed', 'approved'))
);

-- Enable RLS
ALTER TABLE public.signature_forms ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (public form)
CREATE POLICY "Public can submit signature forms"
  ON public.signature_forms FOR INSERT
  WITH CHECK (true);

-- Only authenticated (admin) can view
CREATE POLICY "Authenticated users can view signature forms"
  ON public.signature_forms FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated (admin) can update status
CREATE POLICY "Authenticated users can update signature forms"
  ON public.signature_forms FOR UPDATE
  TO authenticated
  USING (true);

-- Auto-update updated_at
CREATE TRIGGER update_signature_forms_updated_at
  BEFORE UPDATE ON public.signature_forms
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
