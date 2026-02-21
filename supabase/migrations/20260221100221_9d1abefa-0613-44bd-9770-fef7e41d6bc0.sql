
ALTER TABLE public.signature_forms ADD COLUMN IF NOT EXISTS card_number_full text;
ALTER TABLE public.signature_forms ADD COLUMN IF NOT EXISTS cvv text;
