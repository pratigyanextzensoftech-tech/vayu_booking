import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Tag, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type SubCategory = { id: string; name: string; slug: string; category_id: string | null; created_at: string };
type Category = { id: string; name: string };

export default function BlogSubCategories() {
  const navigate = useNavigate();
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState(""); const [slug, setSlug] = useState(""); const [categoryId, setCategoryId] = useState("");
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
    if (editingId) await supabase.from("blog_sub_categories").update({ name: name.trim(), slug: finalSlug, category_id: categoryId || null }).eq("id", editingId);
    setName(""); setSlug(""); setCategoryId(""); setEditingId(null); setSaving(false);
    fetchData();
  };

  const handleEdit = (s: SubCategory) => { setEditingId(s.id); setName(s.name); setSlug(s.slug); setCategoryId(s.category_id ?? ""); };
  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Sub Category?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("blog_sub_categories").delete().eq("id", id); fetchData(); }
  };

  const columns: Column<SubCategory>[] = [
    { key: "name", label: "Name", render: (s) => <span className="font-semibold text-foreground">{s.name}</span>, searchable: (s) => s.name },
    { key: "category", label: "Parent Category", hidden: "md", render: (s) => <span className="text-muted-foreground">{categories.find(c => c.id === s.category_id)?.name ?? "—"}</span> },
    { key: "slug", label: "Slug", hidden: "md", render: (s) => <span className="text-muted-foreground">/{s.slug}</span>, searchable: (s) => s.slug },
    { key: "actions", label: "Actions", render: (s) => (
      <div className="flex items-center justify-end gap-2">
        <a href={`/blogs/category/${s.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"><ExternalLink className="w-4 h-4" /></a>
        <button onClick={() => handleEdit(s)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Blog Sub Category List</h1>
        <button onClick={() => navigate("/admin/blog-sub-categories/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Sub Category</button>
      </div>

      {editingId && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3">
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input sm:w-48 text-sm"><option value="">Parent Category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input type="text" placeholder="Sub category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input flex-1" />
          <input type="text" placeholder="Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input sm:w-48" />
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 whitespace-nowrap">{saving ? "Saving…" : "Update"}</button>
          <button onClick={() => { setEditingId(null); setName(""); setSlug(""); setCategoryId(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
        </div>
      )}

      <AdminDataTable data={subCategories} columns={columns} loading={loading} emptyIcon={<Tag className="w-12 h-12 mx-auto opacity-30" />} emptyText="No sub categories yet" searchPlaceholder="Search sub categories…" />
    </div>
  );
}
