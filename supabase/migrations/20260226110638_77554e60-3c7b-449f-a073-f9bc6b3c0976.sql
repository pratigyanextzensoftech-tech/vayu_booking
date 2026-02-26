
-- Create role_permissions table to store dynamic module access per role
CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL,
  module text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(role, module)
);

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- Only admins can manage permissions
CREATE POLICY "Admins can manage role permissions"
ON public.role_permissions
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Authenticated users can read permissions (needed for sidebar)
CREATE POLICY "Authenticated can view role permissions"
ON public.role_permissions
FOR SELECT
TO authenticated
USING (true);

-- Seed default permissions
INSERT INTO public.role_permissions (role, module) VALUES
  ('admin', 'dashboard'), ('admin', 'pages'), ('admin', 'blogs'), ('admin', 'categories'),
  ('admin', 'menus'), ('admin', 'leads'), ('admin', 'signatures'), ('admin', 'users'), ('admin', 'settings'),
  ('editor', 'dashboard'), ('editor', 'pages'), ('editor', 'blogs'), ('editor', 'categories'),
  ('editor', 'leads'), ('editor', 'signatures'),
  ('author', 'dashboard'), ('author', 'pages'), ('author', 'blogs');
