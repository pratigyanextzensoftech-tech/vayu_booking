import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "admin" | "editor" | "author";

export function useRole() {
  const { user } = useAuth();
  const [role, setRole] = useState<AppRole | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setRole(null); setPermissions([]); setLoading(false); return; }

    const fetchRoleAndPerms = async () => {
      const [roleRes, permRes] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).single(),
        supabase.from("role_permissions").select("role, module"),
      ]);

      const userRole = (roleRes.data?.role as AppRole) ?? null;
      setRole(userRole);

      if (userRole && permRes.data) {
        const mods = permRes.data.filter(r => r.role === userRole).map(r => r.module);
        setPermissions(mods);
      } else {
        setPermissions([]);
      }
      setLoading(false);
    };
    fetchRoleAndPerms();
  }, [user]);

  const hasPermission = (module: string) => permissions.includes(module);

  return { role, loading, hasPermission };
}
