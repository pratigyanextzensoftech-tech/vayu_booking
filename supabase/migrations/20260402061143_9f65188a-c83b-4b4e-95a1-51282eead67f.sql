ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS show_flight_form boolean NOT NULL DEFAULT true;
ALTER TABLE public.blogs ADD COLUMN IF NOT EXISTS show_flight_form boolean NOT NULL DEFAULT true;
ALTER TABLE public.offers ADD COLUMN IF NOT EXISTS show_flight_form boolean NOT NULL DEFAULT true;