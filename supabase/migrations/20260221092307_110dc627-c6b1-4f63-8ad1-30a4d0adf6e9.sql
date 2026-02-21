
-- Add new columns for credit card authorization form
ALTER TABLE public.signature_forms
  ADD COLUMN IF NOT EXISTS currency text,
  ADD COLUMN IF NOT EXISTS card_type text,
  ADD COLUMN IF NOT EXISTS total_amount numeric,
  ADD COLUMN IF NOT EXISTS card_number_last4 text,
  ADD COLUMN IF NOT EXISTS exp_month text,
  ADD COLUMN IF NOT EXISTS exp_year text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS zip_code text,
  ADD COLUMN IF NOT EXISTS reservation_number text,
  ADD COLUMN IF NOT EXISTS reference_number text UNIQUE,
  ADD COLUMN IF NOT EXISTS transaction_ref_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS device_info text,
  ADD COLUMN IF NOT EXISTS browser_info text,
  ADD COLUMN IF NOT EXISTS checksum text,
  ADD COLUMN IF NOT EXISTS signed_at timestamp with time zone DEFAULT now();

-- Remove columns not in the form
ALTER TABLE public.signature_forms
  DROP COLUMN IF EXISTS origin,
  DROP COLUMN IF EXISTS destination,
  DROP COLUMN IF EXISTS departure_date,
  DROP COLUMN IF EXISTS return_date,
  DROP COLUMN IF EXISTS num_travelers,
  DROP COLUMN IF EXISTS nationality,
  DROP COLUMN IF EXISTS travel_type,
  DROP COLUMN IF EXISTS alternate_phone;

-- Make address nullable since it's now split into address + city + state + zip
ALTER TABLE public.signature_forms ALTER COLUMN address DROP NOT NULL;
