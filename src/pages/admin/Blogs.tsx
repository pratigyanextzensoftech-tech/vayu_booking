import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, Edit, Trash2, Globe, FileText, Upload, X, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import JoditEditor from "jodit-react";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type Blog = {
  id: string; title: string; slug: string; status: string; featured_image: string | null; og_image: string | null;
  category_id: string | null; sub_category_id: string | null; added_by: string | null;
  short_description: string | null; long_description: string | null; sub_title: string | null;
  is_featured: boolean; meta_title: string | null; meta_keyword: string | null; meta_description: string | null;
  content: any; created_at: string;
};

type Category = { id: string; name: string; slug: string };
type SubCategory = { id: string; name: string; slug: string; category_id: string | null };

// --- Blog Editor (shared for Add & Edit) ---
export function BlogEditor({ blogToEdit, onDone }: { blogToEdit?: Blog | null; onDone: () => void }) {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [allSubCategories, setAllSubCategories] = useState<SubCategory[]>([]);
  const [filteredSubCats, setFilteredSubCats] = useState<SubCategory[]>([]);
  const [title, setTitle] = useState(""); const [slug, setSlug] = useState("");
  const [featuredImage, setFeaturedImage] = useState(""); const [ogImage, setOgImage] = useState("");
  const [categoryId, setCategoryId] = useState(""); const [subCategoryId, setSubCategoryId] = useState("");
  const [addedBy, setAddedBy] = useState(""); const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState(""); const [subTitle, setSubTitle] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState(""); const [metaKeyword, setMetaKeyword] = useState("");
  const [metaDesc, setMetaDesc] = useState(""); const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false); const [uploadingOg, setUploadingOg] = useState(false);
  const [showFlightForm, setShowFlightForm] = useState(true);
  const isNew = !blogToEdit?.id;
  const editorConfig = useMemo(() => ({ readonly: false, height: 300, toolbarAdaptive: false }), []);

  useEffect(() => {
    Promise.all([
      supabase.from("blog_categories").select("*").order("name"),
      supabase.from("blog_sub_categories").select("*").order("name"),
    ]).then(([catRes, subRes]) => { if (catRes.data) setCategories(catRes.data); if (subRes.data) setAllSubCategories(subRes.data)
      ;   }
  
  );
  
  }, []);

  useEffect(() => { setFilteredSubCats(categoryId ? allSubCategories.filter(s => s.category_id === categoryId) : []); }, [categoryId, allSubCategories]);

  useEffect(() => {
    if (blogToEdit?.id) {
      setTitle(blogToEdit.title); setSlug(blogToEdit.slug);
      setFeaturedImage(blogToEdit.featured_image ?? ""); setOgImage(blogToEdit.og_image ?? "");
      setCategoryId(blogToEdit.category_id ?? ""); setSubCategoryId(blogToEdit.sub_category_id ?? "");
      setAddedBy(blogToEdit.added_by ?? ""); setSubTitle(blogToEdit.sub_title ?? "");
      setShortDesc(blogToEdit.short_description ?? ""); setLongDesc(blogToEdit.long_description ?? "");
      setIsFeatured(blogToEdit.is_featured ?? false);
      setMetaTitle(blogToEdit.meta_title ?? ""); setMetaKeyword(blogToEdit.meta_keyword ?? "");
      setMetaDesc(blogToEdit.meta_description ?? "");
      setShowFlightForm((blogToEdit as any).show_flight_form ?? true);
    }
  }, [blogToEdit]);

  const handleFileUpload = async (file: File, setUrl: (u: string) => void, setUploading: (v: boolean) => void) => {
    if (file.size > 1024 * 1024) { Swal.fire({ icon: "error", title: "File too large" }); return; }
    setUploading(true);
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("page-assets").upload(path, file);
    if (error) Swal.fire({ icon: "error", title: "Upload failed", text: error.message });
    else { const { data } = supabase.storage.from("page-assets").getPublicUrl(path); setUrl(data.publicUrl); }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!title.trim()) { Swal.fire({ icon: "warning", title: "Title is required" }); return; }
    if (!categoryId) { Swal.fire({ icon: "warning", title: "Category is required" }); return; }
    if (!subCategoryId) { Swal.fire({ icon: "warning", title: "Sub Category is required" }); return; }
    setSaving(true);
    const payload: any = {
      title: title.trim(), slug: slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      status: "active", featured_image: featuredImage || null, og_image: ogImage || null,
      category_id: categoryId || null, sub_category_id: subCategoryId || null,
      added_by: addedBy || null, short_description: shortDesc || null, long_description: longDesc || null,
      sub_title: subTitle || null, is_featured: isFeatured, meta_title: metaTitle || null,
      meta_keyword: metaKeyword || null, meta_description: metaDesc || null, author_id: user?.id,
      show_flight_form: showFlightForm,
    };
    if (isNew) await supabase.from("blogs").insert(payload);
    else await supabase.from("blogs").update(payload).eq("id", blogToEdit!.id);
    setSaving(false); onDone();
  };

  const FileUploadField = ({ label, value, onChange, uploading, setUploading }: { label: string; value: string; onChange: (v: string) => void; uploading: boolean; setUploading: (v: boolean) => void }) => (
    <div>
      <label className="text-xs font-medium text-foreground mb-1 block">{label}</label>
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-border"><img src={value} alt={label} className="w-full h-28 object-cover" /><button onClick={() => onChange("")} className="absolute top-1.5 right-1.5 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors"><X className="w-3.5 h-3.5" /></button></div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-1.5 py-4 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
          {uploading ? <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" /> : <><Upload className="w-5 h-5 text-muted-foreground" /><span className="text-xs text-muted-foreground">Upload (max 1MB)</span></>}
          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={e => { const f = e.target.files?.[0]; if (f) handleFileUpload(f, onChange, setUploading); }} />
        </label>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">{isNew ? "Add Blog" : "Edit Blog"}</h1>
        <div className="flex items-center gap-3">
          <button onClick={onDone} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">{saving ? "Saving…" : "Submit"}</button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            <div><label className="text-xs font-medium text-foreground mb-1 block">Title <span className="text-destructive">*</span></label><input type="text" placeholder="Enter blog title" value={title} onChange={e => { setTitle(e.target.value); if (isNew) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Slug</label><input type="text" placeholder="blog-slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input text-sm" /></div>
            <FileUploadField label="Image" value={featuredImage} onChange={setFeaturedImage} uploading={uploadingImage} setUploading={setUploadingImage} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-foreground mb-1 block">Category <span className="text-destructive">*</span></label><select value={categoryId} onChange={e => { setCategoryId(e.target.value); setSubCategoryId(""); }} className="form-input text-sm"><option value="">Select Some Options</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="text-xs font-medium text-foreground mb-1 block">Sub Category <span className="text-destructive">*</span></label><select value={subCategoryId} onChange={e => setSubCategoryId(e.target.value)} className="form-input text-sm" disabled={!categoryId}><option value="">Select Some Options</option>{filteredSubCats.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            </div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Added By</label><input type="text" placeholder="Added By Name" value={addedBy} onChange={e => setAddedBy(e.target.value)} className="form-input text-sm" /></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Short Description</p><JoditEditor value={shortDesc} config={editorConfig} onBlur={c => setShortDesc(c)} /></div>
          <div className="bg-card border border-border rounded-2xl p-4"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Long Description</p><JoditEditor value={longDesc} config={editorConfig} onBlur={c => setLongDesc(c)} /></div>
        </div>
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Additional</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Sub Title (Optional)</label><input type="text" placeholder="Enter Sub title" value={subTitle} onChange={e => setSubTitle(e.target.value)} className="form-input text-sm" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Featured</label><select value={isFeatured ? "yes" : "no"} onChange={e => setIsFeatured(e.target.value === "yes")} className="form-input text-sm"><option value="no">No</option><option value="yes">Yes</option></select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Show Flight Search Form</label><select value={showFlightForm ? "yes" : "no"} onChange={e => setShowFlightForm(e.target.value === "yes")} className="form-input text-sm"><option value="yes">Yes</option><option value="no">No</option></select></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Title</label><input type="text" placeholder="Enter meta title" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} className="form-input text-sm" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Keyword</label><input type="text" placeholder="Enter meta keyword" value={metaKeyword} onChange={e => setMetaKeyword(e.target.value)} className="form-input text-sm" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Description</label><textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} className="form-input text-sm resize-none" rows={3} placeholder="Enter meta description" /></div>
            <FileUploadField label="OG Image" value={ogImage} onChange={setOgImage} uploading={uploadingOg} setUploading={setUploadingOg} />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Blog List ---
export default function Blogs() {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  const fetchData = async () => {
    setLoading(true);
    const [blogRes, catRes] = await Promise.all([
      supabase.from("blogs").select("*").order("created_at", { ascending: false }),
      supabase.from("blog_categories").select("*").order("name"),
    ]);
    if (blogRes.data) setBlogs(blogRes.data as Blog[]);

    if (catRes.data) setCategories(catRes.data);
    console.log(blogRes.data)
    console.log(catRes.data)
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Blog?", text: "This cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("blogs").delete().eq("id", id); fetchData(); }
  };

  if (editingBlog) {
    return <BlogEditor blogToEdit={editingBlog} onDone={() => { setEditingBlog(null); fetchData(); }} />;
  }

  const columns: Column<Blog>[] = [
    { key: "title", label: "Title", render: (b) => <span className="font-semibold text-foreground">{b.title}</span>, searchable: (b) => b.title },
    { key: "category", label: "Category", hidden: "md", render: (b) => <span className="text-muted-foreground">{categories.find(c => c.id === b.category_id)?.name ?? "—"}</span> },
    { key: "status", label: "Status", render: (b) => (
      <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${b.status === "active" || b.status === "published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
        {b.status === "active" || b.status === "published" ? <Globe className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
        {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
      </span>
    )},
    { key: "actions", label: "Actions", render: (b) => (
      <div className="flex items-center justify-end gap-2">
        {(b.status === "active" || b.status === "published") && (
          <a href={`/${b.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors"><ExternalLink className="w-4 h-4" /></a>
        )}
        <button onClick={() => setEditingBlog(b)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(b.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Blog List</h1><p className="text-sm text-muted-foreground mt-1">{blogs.length} posts</p></div>
        <button onClick={() => navigate("/admin/blogs/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Blog</button>
      </div>
      <AdminDataTable data={blogs} columns={columns} loading={loading} emptyIcon={<FileText className="w-12 h-12 mx-auto opacity-30" />} emptyText="No blogs yet" searchPlaceholder="Search blogs…" />
    </div>
  );
}
