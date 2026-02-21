import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "admin" | "editor" | "author";

const PERMISSIONS: Record<AppRole, string[]> = {
  admin: ["dashboard", "pages", "blogs", "categories", "menus", "leads", "signatures", "users", "settings"],
  editor: ["dashboard", "pages", "blogs", "categories", "leads", "signatures"],
  author: ["dashboard", "pages", "blogs"],
};

export function useRole() {
  const { user } = useAuth();
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setRole(null); setLoading(false); return; }

    const fetch = async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .limit(1)
        .single();

      setRole((data?.role as AppRole) ?? null);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const hasPermission = (module: string) => {
    if (!role) return false;
    return PERMISSIONS[role]?.includes(module) ?? false;
  };

  return { role, loading, hasPermission };
}
