import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
import Swal from "sweetalert2";

type SubCategory = { id: string; name: string; slug: string; category_id: string | null; created_at: string };
type Category = { id: string; name: string };

export default function BlogSubCategories() {
  const navigate = useNavigate();
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const [subRes, catRes] = await Promise.all([
      supabase.from("blog_sub_categories").select("*").order("name"),
      supabase.from("blog_categories").select("id, name").order("name"),
    ]);
    if (subRes.data) setSubCategories(subRes.data);
    if (catRes.data) setCategories(catRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    if (editingId) {
      await supabase.from("blog_sub_categories").update({ name: name.trim(), slug: finalSlug, category_id: categoryId || null }).eq("id", editingId);
    }
    setName(""); setSlug(""); setCategoryId(""); setEditingId(null); setSaving(false);
    fetchData();
  };

  const handleEdit = (s: SubCategory) => { setEditingId(s.id); setName(s.name); setSlug(s.slug); setCategoryId(s.category_id ?? ""); };

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Sub Category?", text: "This cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("blog_sub_categories").delete().eq("id", id); fetchData(); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Blog Sub Category List</h1>
        <button onClick={() => navigate("/admin/blog-sub-categories/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Sub Category
        </button>
      </div>

      {editingId && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3">
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input sm:w-48 text-sm">
            <option value="">Parent Category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="text" placeholder="Sub category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input flex-1" />
          <input type="text" placeholder="Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input sm:w-48" />
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 whitespace-nowrap">
            {saving ? "Saving…" : "Update"}
          </button>
          <button onClick={() => { setEditingId(null); setName(""); setSlug(""); setCategoryId(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : subCategories.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground"><Tag className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No sub categories yet</p></div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Parent Category</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Slug</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {subCategories.map(sub => (
                <tr key={sub.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-4 font-semibold text-foreground">{sub.name}</td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{categories.find(c => c.id === sub.category_id)?.name ?? "—"}</td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">/{sub.slug}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleEdit(sub)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(sub.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
