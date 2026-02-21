
-- Add icon and source_type columns to menu_items for icon support and auto-sync
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS icon text DEFAULT NULL;
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS source_type text DEFAULT 'custom';
ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS source_id uuid DEFAULT NULL;
