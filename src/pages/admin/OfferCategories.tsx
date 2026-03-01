import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Tag, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type Category = { id: string; name: string; slug: string; created_at: string };

export default function OfferCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState(""); const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    const { data } = await supabase.from("offer_categories").select("*").order("name");
    if (data) setCategories(data);
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    if (editingId) await supabase.from("offer_categories").update({ name: name.trim(), slug: finalSlug }).eq("id", editingId);
    else await supabase.from("offer_categories").insert({ name: name.trim(), slug: finalSlug });
    setName(""); setSlug(""); setEditingId(null); setSaving(false);
    fetchCategories();
  };

  const handleEdit = (cat: Category) => { setEditingId(cat.id); setName(cat.name); setSlug(cat.slug); };
  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Category?", text: "Offers using this will be unlinked.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("offer_categories").delete().eq("id", id); fetchCategories(); }
  };

  const columns: Column<Category>[] = [
    { key: "name", label: "Name", render: (c) => <span className="font-semibold text-foreground">{c.name}</span>, searchable: (c) => c.name },
    { key: "slug", label: "Slug", hidden: "md", render: (c) => <span className="text-muted-foreground">/{c.slug}</span>, searchable: (c) => c.slug },
    { key: "actions", label: "Actions", render: (c) => (
      <div className="flex items-center justify-end gap-2">
        <a href={`/offers?category=${c.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"><ExternalLink className="w-4 h-4" /></a>
        <button onClick={() => handleEdit(c)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Offer Category List</h1>
        <button onClick={() => navigate("/admin/offer-categories/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Category</button>
      </div>

      {editingId && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input flex-1" />
          <input type="text" placeholder="Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input sm:w-48" />
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 whitespace-nowrap">{saving ? "Saving…" : "Update"}</button>
          <button onClick={() => { setEditingId(null); setName(""); setSlug(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
        </div>
      )}

      <AdminDataTable data={categories} columns={columns} loading={loading} emptyIcon={<Tag className="w-12 h-12 mx-auto opacity-30" />} emptyText="No categories yet" searchPlaceholder="Search categories…" />
    </div>
  );
}
