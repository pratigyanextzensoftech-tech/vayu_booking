import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/hooks/useRole";
import { Plus, Edit, Trash2, Users as UsersIcon, Shield } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type Profile = { id: string; user_id: string; name: string; mobile: string | null; profile_picture: string | null; gender: string | null; created_at: string };
type UserRole = { user_id: string; role: string };

export default function UsersPage() {
  const { role: myRole } = useRole();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState(""); const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState(""); const [formMobile, setFormMobile] = useState("");
  const [formGender, setFormGender] = useState(""); const [formRole, setFormRole] = useState("editor");
  const [saving, setSaving] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  const fetchData = async () => {
    setLoading(true);
    const [profRes, roleRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role"),
    ]);
    if (profRes.data) setProfiles(profRes.data);
    if (roleRes.data) setRoles(roleRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const getRoleForUser = (userId: string) => roles.find(r => r.user_id === userId)?.role ?? "—";

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile); setFormName(profile.name); setFormMobile(profile.mobile ?? "");
    setFormGender(profile.gender ?? ""); setFormRole(getRoleForUser(profile.user_id)); setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editingProfile) {
      await supabase.from("profiles").update({ name: formName.trim(), mobile: formMobile || null, gender: formGender || null }).eq("id", editingProfile.id);
      const currentRole = getRoleForUser(editingProfile.user_id);
      if (currentRole !== formRole) {
        await supabase.from("user_roles").delete().eq("user_id", editingProfile.user_id);
        await supabase.from("user_roles").insert({ user_id: editingProfile.user_id, role: formRole as any });
      }
    } else {
      if (!formEmail || !formPassword) { setSaving(false); return Swal.fire("Error", "Email and password are required.", "error"); }
      const { data: signupData, error: signupError } = await supabase.auth.signUp({ email: formEmail.trim(), password: formPassword, options: { data: { name: formName.trim() } } });
      if (signupError) { setSaving(false); return Swal.fire("Error", signupError.message, "error"); }
      if (signupData.user) {
        await supabase.from("profiles").update({ name: formName.trim(), mobile: formMobile || null, gender: formGender || null }).eq("user_id", signupData.user.id);
        await supabase.from("user_roles").insert({ user_id: signupData.user.id, role: formRole as any });
      }
    }
    resetForm(); setSaving(false); fetchData();
  };

  const resetForm = () => { setShowForm(false); setEditingProfile(null); setFormName(""); setFormEmail(""); setFormPassword(""); setFormMobile(""); setFormGender(""); setFormRole("editor"); };

  const handleDelete = async (profile: Profile) => {
    const r = await Swal.fire({ title: "Delete User?", text: "This will remove the user permanently.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) {
      await supabase.from("user_roles").delete().eq("user_id", profile.user_id);
      await supabase.from("profiles").delete().eq("id", profile.id);
      fetchData();
    }
  };

  if (myRole !== "admin") {
    return <div className="text-center py-24 text-muted-foreground"><Shield className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="font-medium">Admin access required</p></div>;
  }

  const columns: Column<Profile>[] = [
    { key: "name", label: "Name", render: (p) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{p.name?.charAt(0).toUpperCase() || "?"}</div>
        <span className="font-semibold text-foreground">{p.name || "Unnamed"}</span>
      </div>
    ), searchable: (p) => p.name },
    { key: "mobile", label: "Mobile", hidden: "md", render: (p) => <span className="text-muted-foreground">{p.mobile ?? "—"}</span>, searchable: (p) => p.mobile ?? "" },
    { key: "gender", label: "Gender", hidden: "md", render: (p) => <span className="text-muted-foreground capitalize">{p.gender ?? "—"}</span> },
    { key: "role", label: "Role", render: (p) => (
      <span className="inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 bg-primary/10 text-primary border-primary/20 capitalize">
        <Shield className="w-3 h-3" /> {getRoleForUser(p.user_id)}
      </span>
    )},
    { key: "actions", label: "Actions", render: (p) => (
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => handleEditProfile(p)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(p)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Users</h1><p className="text-sm text-muted-foreground mt-1">{profiles.length} users</p></div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add User</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">{editingProfile ? "Edit User" : "New User"}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" placeholder="Name" value={formName} onChange={e => setFormName(e.target.value)} className="form-input text-sm" />
            {!editingProfile && <input type="email" placeholder="Email" value={formEmail} onChange={e => setFormEmail(e.target.value)} className="form-input text-sm" />}
            {!editingProfile && <input type="password" placeholder="Password" value={formPassword} onChange={e => setFormPassword(e.target.value)} className="form-input text-sm" />}
            <input type="text" placeholder="Mobile" value={formMobile} onChange={e => setFormMobile(e.target.value)} className="form-input text-sm" />
            <select value={formGender} onChange={e => setFormGender(e.target.value)} className="form-input text-sm"><option value="">Gender</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select>
            <select value={formRole} onChange={e => setFormRole(e.target.value)} className="form-input text-sm"><option value="admin">Admin</option><option value="editor">Editor</option><option value="author">Author</option></select>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">{saving ? "Saving…" : editingProfile ? "Update" : "Create User"}</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
      )}

      <AdminDataTable data={profiles} columns={columns} loading={loading} emptyIcon={<UsersIcon className="w-12 h-12 mx-auto opacity-30" />} emptyText="No users yet" searchPlaceholder="Search users…" />
    </div>
  );
}
