import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, Edit, Trash2, Search, Globe, FileText, Upload, X } from "lucide-react";
import Swal from "sweetalert2";
import JoditEditor from "jodit-react";

type Blog = {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured_image: string | null;
  og_image: string | null;
  category_id: string | null;
  module: string;
  meta_title: string | null;
  meta_keyword: string | null;
  meta_description: string | null;
  content: any;
  created_at: string;
};

type Category = { id: string; name: string; slug: string };

// --- Blog Editor (shared for Add & Edit) ---
export function BlogEditor({ blogToEdit, onDone }: { blogToEdit?: Blog | null; onDone: () => void }) {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("active");
  const [featuredImage, setFeaturedImage] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [module, setModule] = useState("all");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeyword, setMetaKeyword] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);

  const isNew = !blogToEdit?.id;

  const editorConfig = useMemo(() => ({ readonly: false, height: 400, toolbarAdaptive: false }), []);

  useEffect(() => {
    supabase.from("blog_categories").select("*").order("name").then(({ data }) => { if (data) setCategories(data); });
  }, []);

  useEffect(() => {
    if (blogToEdit?.id) {
      setTitle(blogToEdit.title); setSlug(blogToEdit.slug); setStatus(blogToEdit.status);
      setFeaturedImage(blogToEdit.featured_image ?? ""); setOgImage(blogToEdit.og_image ?? "");
      setCategoryId(blogToEdit.category_id ?? ""); setModule(blogToEdit.module ?? "all");
      setMetaTitle(blogToEdit.meta_title ?? ""); setMetaKeyword(blogToEdit.meta_keyword ?? "");
      setMetaDesc(blogToEdit.meta_description ?? "");
      setDescription(typeof blogToEdit.content === "string" ? blogToEdit.content : "");
    }
  }, [blogToEdit]);

  const handleFileUpload = async (file: File, setUrl: (u: string) => void, setUploading: (v: boolean) => void) => {
    if (file.size > 1024 * 1024) { Swal.fire({ icon: "error", title: "File too large", text: "Max 1MB." }); return; }
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("page-assets").upload(path, file);
    if (error) { Swal.fire({ icon: "error", title: "Upload failed", text: error.message }); }
    else { const { data } = supabase.storage.from("page-assets").getPublicUrl(path); setUrl(data.publicUrl); }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!title.trim()) { Swal.fire({ icon: "warning", title: "Title required" }); return; }
    const finalSlug = slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    const payload = {
      title: title.trim(), slug: finalSlug, status,
      featured_image: featuredImage || null, og_image: ogImage || null,
      category_id: categoryId || null, module,
      meta_title: metaTitle || null, meta_keyword: metaKeyword || null,
      meta_description: metaDesc || null, content: description, author_id: user?.id,
    };
    if (isNew) await supabase.from("blogs").insert(payload);
    else await supabase.from("blogs").update(payload).eq("id", blogToEdit!.id);
    setSaving(false); onDone();
  };

  const FileUploadField = ({ label, value, onChange, uploading, setUploading }: { label: string; value: string; onChange: (v: string) => void; uploading: boolean; setUploading: (v: boolean) => void }) => (
    <div>
      <label className="text-xs font-medium text-foreground mb-1 block">{label}</label>
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-border">
          <img src={value} alt={label} className="w-full h-28 object-cover" />
          <button onClick={() => onChange("")} className="absolute top-1.5 right-1.5 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors"><X className="w-3.5 h-3.5" /></button>
        </div>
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
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <input type="text" placeholder="Blog title" value={title} onChange={e => { setTitle(e.target.value); if (isNew) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input text-lg font-semibold" />
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Description</p>
            <JoditEditor value={description} config={editorConfig} onBlur={c => setDescription(c)} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Settings</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Slug</label><input type="text" placeholder="Blog Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input text-sm" /></div>
            <FileUploadField label="Featured Image" value={featuredImage} onChange={setFeaturedImage} uploading={uploadingFeatured} setUploading={setUploadingFeatured} />
            <FileUploadField label="OG Image" value={ogImage} onChange={setOgImage} uploading={uploadingOg} setUploading={setUploadingOg} />
            <div><label className="text-xs font-medium text-foreground mb-1 block">Status</label><select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Category</label><select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input text-sm"><option value="">None</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Module</label><select value={module} onChange={e => setModule(e.target.value)} className="form-input text-sm"><option value="all">All</option><option value="flights">Flights</option><option value="holidays">Holidays</option><option value="hotels">Hotels</option><option value="visa">Visa</option></select></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Title</label><textarea value={metaTitle} onChange={e => setMetaTitle(e.target.value)} className="form-input text-sm resize-none" rows={2} placeholder="Meta title" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Keyword</label><textarea value={metaKeyword} onChange={e => setMetaKeyword(e.target.value)} className="form-input text-sm resize-none" rows={2} placeholder="Meta keywords" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Meta Description</label><textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} className="form-input text-sm resize-none" rows={3} placeholder="Meta description" /></div>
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
  const [search, setSearch] = useState("");
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  const fetchData = async () => {
    setLoading(true);
    const [blogRes, catRes] = await Promise.all([
      supabase.from("blogs").select("*").order("created_at", { ascending: false }),
      supabase.from("blog_categories").select("*").order("name"),
    ]);
    if (blogRes.data) setBlogs(blogRes.data);
    if (catRes.data) setCategories(catRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Blog?", text: "This cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("blogs").delete().eq("id", id); fetchData(); }
  };

  const filtered = blogs.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  if (editingBlog) {
    return <BlogEditor blogToEdit={editingBlog} onDone={() => { setEditingBlog(null); fetchData(); }} />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Blog List</h1><p className="text-sm text-muted-foreground mt-1">{blogs.length} posts</p></div>
        <button onClick={() => navigate("/admin/blogs/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Blog</button>
      </div>

      <div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><input type="text" placeholder="Search blogs…" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" /></div>

      {loading ? <div className="flex items-center justify-center py-24"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground"><FileText className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="font-medium">No blogs yet</p></div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/40">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {filtered.map(blog => (
                  <tr key={blog.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{blog.title}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{categories.find(c => c.id === blog.category_id)?.name ?? "—"}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${blog.status === "active" || blog.status === "published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                        {blog.status === "active" || blog.status === "published" ? <Globe className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        {blog.status.charAt(0).toUpperCase() + blog.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setEditingBlog(blog)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(blog.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
