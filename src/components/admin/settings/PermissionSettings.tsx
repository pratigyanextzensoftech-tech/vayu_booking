import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Save } from "lucide-react";
import Swal from "sweetalert2";

const ROLES = ["admin", "editor", "author"] as const;
const MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "pages", label: "Page Management" },
  { key: "blogs", label: "Blog Management" },
  { key: "offers", label: "Offer Management" },
  { key: "testimonials", label: "Testimonial Management" },
  { key: "categories", label: "Categories" },
  { key: "menus", label: "Menu Management" },
  { key: "permissions", label: "Permissions" },
  { key: "leads", label: "Leads" },
  { key: "signatures", label: "Signature Forms" },
  { key: "users", label: "User Management" },
  { key: "settings", label: "Settings" },
];

type PermMap = Record<string, Set<string>>;

export default function PermissionSettings() {
  const [perms, setPerms] = useState<PermMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("role_permissions").select("role, module");
      const map: PermMap = {};
      ROLES.forEach(r => (map[r] = new Set()));
      data?.forEach(row => map[row.role]?.add(row.module));
      setPerms(map);
      setLoading(false);
    })();
  }, []);

  const toggle = (role: string, mod: string) => {
    setPerms(prev => {
      const next = { ...prev };
      const s = new Set(next[role]);
      s.has(mod) ? s.delete(mod) : s.add(mod);
      next[role] = s;
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    // Delete all and re-insert
    await supabase.from("role_permissions").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    const rows: { role: string; module: string }[] = [];
    ROLES.forEach(role => perms[role]?.forEach(mod => rows.push({ role, module: mod })));
    if (rows.length) await supabase.from("role_permissions").insert(rows);
    setSaving(false);
    Swal.fire({ icon: "success", title: "Saved", text: "Permissions updated successfully.", timer: 1500, showConfirmButton: false });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Role Permissions</h2>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Permissions"}
        </button>
      </div>

      <p className="text-sm text-muted-foreground">
        Toggle which modules each role can access in the admin panel.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-foreground">Module</th>
              {ROLES.map(role => (
                <th key={role} className="text-center py-3 px-4 font-semibold text-foreground capitalize">{role}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULES.map(mod => (
              <tr key={mod.key} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="py-3 px-4 font-medium text-foreground">{mod.label}</td>
                {ROLES.map(role => (
                  <td key={role} className="text-center py-3 px-4">
                    <label className="inline-flex items-center justify-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={perms[role]?.has(mod.key) ?? false}
                        onChange={() => toggle(role, mod.key)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30 cursor-pointer"
                      />
                    </label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
