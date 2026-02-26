import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Swal from "sweetalert2";

export default function AddBlogSubCategory() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  useState(() => {
    supabase.from("blog_categories").select("id, name").order("name").then(({ data }) => { if (data) setCategories(data); });
  });

  const handleSave = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Name required" }); return; }
    if (!categoryId) { Swal.fire({ icon: "warning", title: "Category required" }); return; }
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    await supabase.from("blog_sub_categories").insert({ name: name.trim(), slug: finalSlug, category_id: categoryId });
    setSaving(false);
    navigate("/admin/blog-sub-categories");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Add Blog Sub Category</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/blog-sub-categories")} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-4 max-w-lg">
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Parent Category <span className="text-destructive">*</span></label>
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input text-sm">
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Sub Category Name <span className="text-destructive">*</span></label>
          <input type="text" placeholder="Sub category name" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Slug</label>
          <input type="text" placeholder="sub-category-slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input" />
        </div>
      </div>
    </div>
  );
}
