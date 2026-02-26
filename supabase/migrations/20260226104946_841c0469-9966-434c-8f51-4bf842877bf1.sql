
-- Create offer categories table
CREATE TABLE public.offer_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.offer_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins/editors can manage offer categories" ON public.offer_categories FOR ALL USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'editor'::app_role));
CREATE POLICY "Public can view offer categories" ON public.offer_categories FOR SELECT USING (true);

-- Create offers table
CREATE TABLE public.offers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  offer_url TEXT,
  image TEXT,
  coupon_code TEXT,
  category_id UUID REFERENCES public.offer_categories(id) ON DELETE SET NULL,
  short_description TEXT,
  long_description TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins/editors can manage offers" ON public.offers FOR ALL USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'editor'::app_role));
CREATE POLICY "Public can view offers" ON public.offers FOR SELECT USING (true);
