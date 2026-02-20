
ALTER TABLE public.signature_forms
  ALTER COLUMN origin DROP NOT NULL,
  ALTER COLUMN destination DROP NOT NULL,
  ALTER COLUMN departure_date DROP NOT NULL,
  ALTER COLUMN num_travelers SET DEFAULT 1;
