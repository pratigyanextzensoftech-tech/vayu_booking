
-- Add 'customer' to the app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'customer';

-- Add referral columns to profiles table
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS referral_bonus_earned NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wallet_balance NUMERIC DEFAULT 0;

-- Create referral_settings table (admin-configurable)
CREATE TABLE IF NOT EXISTS public.referral_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage referral settings" ON public.referral_settings
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can read referral settings" ON public.referral_settings
  FOR SELECT TO public USING (true);

-- Insert default referral settings
INSERT INTO public.referral_settings (key, value) VALUES
  ('referral_enabled', 'true'),
  ('referrer_bonus', '100'),
  ('referee_bonus', '50'),
  ('bonus_currency', 'INR')
ON CONFLICT (key) DO NOTHING;

-- Create referral_transactions table
CREATE TABLE IF NOT EXISTS public.referral_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES public.profiles(id),
  referee_id UUID NOT NULL REFERENCES public.profiles(id),
  referrer_bonus NUMERIC NOT NULL DEFAULT 0,
  referee_bonus NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'credited',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage referral transactions" ON public.referral_transactions
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own referral transactions" ON public.referral_transactions
  FOR SELECT TO authenticated USING (
    referrer_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
    OR referee_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  );

-- Create currency_rates table
CREATE TABLE IF NOT EXISTS public.currency_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  currency_code TEXT UNIQUE NOT NULL,
  currency_name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  rate_to_inr NUMERIC NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.currency_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage currency rates" ON public.currency_rates
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view active currency rates" ON public.currency_rates
  FOR SELECT TO public USING (is_active = true);

-- Insert default currencies
INSERT INTO public.currency_rates (currency_code, currency_name, symbol, rate_to_inr) VALUES
  ('INR', 'Indian Rupee', '₹', 1),
  ('USD', 'US Dollar', '$', 83.5),
  ('EUR', 'Euro', '€', 91.2),
  ('GBP', 'British Pound', '£', 106.5)
ON CONFLICT (currency_code) DO NOTHING;

-- Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL,
  booking_type TEXT NOT NULL DEFAULT 'flight',
  booking_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  travel_date DATE,
  return_date DATE,
  from_location TEXT,
  to_location TEXT,
  passengers INTEGER DEFAULT 1,
  amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  details JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all bookings" ON public.bookings
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Customers can view own bookings" ON public.bookings
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Admins can insert bookings" ON public.bookings
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code TEXT;
BEGIN
  LOOP
    new_code := upper(substring(md5(random()::text) from 1 for 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE referral_code = new_code);
  END LOOP;
  NEW.referral_code := new_code;
  RETURN NEW;
END;
$$;

-- Trigger to auto-generate referral code on profile creation
CREATE TRIGGER set_referral_code
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  WHEN (NEW.referral_code IS NULL)
  EXECUTE FUNCTION public.generate_referral_code();

-- Allow customers to read their own profile and update it
-- (existing policies already cover this)

-- Allow customer role users to view own bookings insert handled by admin
