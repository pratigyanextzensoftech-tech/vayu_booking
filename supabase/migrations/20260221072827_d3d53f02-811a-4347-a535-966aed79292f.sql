-- Make nationality and travel_type nullable in signature_forms
ALTER TABLE public.signature_forms ALTER COLUMN nationality DROP NOT NULL;
ALTER TABLE public.signature_forms ALTER COLUMN travel_type DROP NOT NULL;