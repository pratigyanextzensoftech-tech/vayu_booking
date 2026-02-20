
-- Create enquiries table
CREATE TABLE public.enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('flight', 'holiday', 'visa', 'hotel', 'contact')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'follow_up', 'closed')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT,
  -- Flight specific
  trip_type TEXT,
  from_city TEXT,
  to_city TEXT,
  departure_date DATE,
  return_date DATE,
  adults INTEGER DEFAULT 1,
  children INTEGER DEFAULT 0,
  infants INTEGER DEFAULT 0,
  cabin_class TEXT,
  -- Holiday / Visa specific
  destination TEXT,
  travel_date DATE,
  num_travelers INTEGER,
  nationality TEXT,
  -- Hotel specific
  city TEXT,
  check_in DATE,
  check_out DATE,
  guests INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert enquiries (public form submissions)
CREATE POLICY "Anyone can submit enquiries"
ON public.enquiries
FOR INSERT
WITH CHECK (true);

-- Only authenticated admins can view enquiries
CREATE POLICY "Authenticated users can view enquiries"
ON public.enquiries
FOR SELECT
TO authenticated
USING (true);

-- Only authenticated users can update enquiries
CREATE POLICY "Authenticated users can update enquiries"
ON public.enquiries
FOR UPDATE
TO authenticated
USING (true);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_enquiries_updated_at
BEFORE UPDATE ON public.enquiries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
