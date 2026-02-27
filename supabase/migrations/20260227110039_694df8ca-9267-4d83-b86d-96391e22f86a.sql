
-- Drop the existing self-read policy
DROP POLICY IF EXISTS "Users can view own role" ON public.user_roles;

-- Replace with admin-only read policy
CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));
