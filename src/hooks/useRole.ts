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
      // Use has_role RPC to determine role without needing direct table access
      const roles: AppRole[] = ["admin", "editor", "author"];
      const roleChecks = await Promise.all(
        roles.map(async (r) => {
          const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: r });
          return data ? r : null;
        })
      );
      const detectedRole = roleChecks.find((r) => r !== null) ?? null;

      const permRes = await supabase.from("role_permissions").select("role, module");

      const userRole = detectedRole;
      setRole(userRole);

      if (userRole && permRes.data) {
        const mods = permRes.data.filter((r: any) => r.role === userRole).map((r: any) => r.module);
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
