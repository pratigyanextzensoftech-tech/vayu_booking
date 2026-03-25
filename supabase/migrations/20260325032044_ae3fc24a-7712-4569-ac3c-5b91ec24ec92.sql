
-- Create backups table to track backup history
CREATE TABLE public.backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  format text NOT NULL DEFAULT 'sql',
  tables_included text[] DEFAULT '{}',
  file_size bigint DEFAULT 0,
  storage_path text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage backups"
  ON public.backups FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Create storage bucket for backups
INSERT INTO storage.buckets (id, name, public)
VALUES ('backups', 'backups', false);

-- Storage RLS: only admins can access backup files
CREATE POLICY "Admins can manage backup files"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'backups' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'backups' AND public.has_role(auth.uid(), 'admin'));
