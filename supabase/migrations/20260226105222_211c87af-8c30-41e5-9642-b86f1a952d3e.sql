
CREATE TABLE public.testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  company_name TEXT,
  designation TEXT,
  phone TEXT,
  email TEXT,
  rating INTEGER NOT NULL DEFAULT 1,
  module TEXT NOT NULL DEFAULT 'B2C',
  profile_image TEXT,
  testimonial_image TEXT,
  type TEXT NOT NULL DEFAULT 'Testimonial',
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins/editors can manage testimonials" ON public.testimonials FOR ALL USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'editor'::app_role));
CREATE POLICY "Public can view testimonials" ON public.testimonials FOR SELECT USING (true);
