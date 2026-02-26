import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import JoditEditor from "jodit-react";
import Swal from "sweetalert2";
import { ArrowLeft, Save, Loader2, X } from "lucide-react";

type Blog = {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured_image: string | null;
  category_id: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keyword: string | null;
  og_image: string | null;
  module: string;
  content: any;
  created_at: string;
};

type Category = { id: string; name: string; slug: string };

interface BlogEditorProps {
  blog?: Blog;
  isNew: boolean;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

const MAX_FILE_SIZE = 1 * 1024 * 1024;

export default function BlogEditor({ blog, isNew, categories, onClose, onSaved }: BlogEditorProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("active");
  const [module, setModule] = useState("all");
  const [categoryId, setCategoryId] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeyword, setMetaKeyword] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ogImageFile, setOgImageFile] = useState<File | null>(null);
  const [ogImagePreview, setOgImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (blog && !isNew) {
      setTitle(blog.title);
      setSlug(blog.slug);
      setStatus(blog.status === "published" ? "active" : blog.status === "draft" ? "inactive" : blog.status);
      setModule((blog as any).module || "all");
      setCategoryId(blog.category_id ?? "");
      setMetaTitle(blog.meta_title ?? "");
      setMetaKeyword((blog as any).meta_keyword ?? "");
      setMetaDesc(blog.meta_description ?? "");
      setDescription(typeof blog.content === "string" ? blog.content : "");
      setImagePreview(blog.featured_image ?? null);
      setOgImagePreview((blog as any).og_image ?? null);
    }
  }, [blog, isNew]);

  const editorRef = useRef(null);
  const editorConfig = useMemo(() => ({
    readonly: false,
    height: 400,
    toolbarAdaptive: false,
    buttons: [
      "bold", "italic", "underline", "strikethrough", "|",
      "font", "fontsize", "brush", "|",
      "align", "|",
      "ul", "ol", "|",
      "outdent", "indent", "|",
      "link", "image", "table", "hr", "|",
      "source", "fullsize", "preview", "|",
      "undo", "redo",
    ],
    removeButtons: [] as string[],
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false,
  }), []);

  const autoSlug = (val: string) =>
    val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isNew) setSlug(autoSlug(val));
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: (f: File | null) => void,
    setPreview: (p: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      Swal.fire({ icon: "error", title: "File Too Large", text: "Maximum file size is 1MB.", confirmButtonColor: "hsl(var(--primary))" });
      e.target.value = "";
      return;
    }
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("page-images").upload(path, file);
    if (error) return null;
    const { data } = supabase.storage.from("page-images").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Swal.fire({ icon: "error", title: "Validation Error", text: "Title is required.", confirmButtonColor: "hsl(var(--primary))" });
      return;
    }
    if (!slug.trim()) {
      Swal.fire({ icon: "error", title: "Validation Error", text: "Slug is required.", confirmButtonColor: "hsl(var(--primary))" });
      return;
    }

    setSaving(true);

    let imageUrl = imagePreview;
    let ogImageUrl = ogImagePreview;

    if (imageFile) {
      const url = await uploadFile(imageFile, "blog-images");
      if (url) imageUrl = url;
    }
    if (ogImageFile) {
      const url = await uploadFile(ogImageFile, "blog-og-images");
      if (url) ogImageUrl = url;
    }

    const dbStatus = status === "active" ? "published" : "draft";

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      status: dbStatus,
      featured_image: imageUrl || null,
      og_image: ogImageUrl || null,
      category_id: categoryId || null,
      meta_title: metaTitle || null,
      meta_description: metaDesc || null,
      meta_keyword: metaKeyword || null,
      content: description,
      module: module,
      author_id: user?.id,
    };

    let error;
    if (isNew) {
      ({ error } = await supabase.from("blogs").insert(payload));
    } else if (blog?.id) {
      ({ error } = await supabase.from("blogs").update(payload).eq("id", blog.id));
    }

    setSaving(false);

    if (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "hsl(var(--primary))" });
      return;
    }

    await Swal.fire({ icon: "success", title: "Success!", text: isNew ? "Blog created successfully." : "Blog updated successfully.", confirmButtonColor: "hsl(var(--primary))", timer: 2000, showConfirmButton: false });
    onSaved();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {isNew ? "Add New Blog" : "Edit Blog"}
          </h1>
        </div>
      </div>

      {/* Section 1: Basic Details */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3.5" style={{ backgroundColor: "hsl(174, 42%, 41%)" }}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Basic Details</h2>
        </div>
        <div className="p-6 space-y-5">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Title <span className="text-destructive">*</span></label>
              <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)} placeholder="Enter blog title" className="form-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Slug <span className="text-destructive">*</span></label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)} placeholder="auto-generated-slug" className="form-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Featured Image <span className="text-muted-foreground text-[10px]">(Max 1MB)</span></label>
              <div className="relative">
                <input type="file" accept="image/*" onChange={e => handleFileChange(e, setImageFile, setImagePreview)} className="form-input text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer" />
                {imagePreview && (
                  <div className="mt-2 relative inline-block">
                    <img src={imagePreview} alt="Preview" className="h-16 w-auto rounded-lg border border-border object-cover" />
                    <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center text-xs"><X className="w-3 h-3" /></button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">OG Image <span className="text-muted-foreground text-[10px]">(Max 1MB)</span></label>
              <div className="relative">
                <input type="file" accept="image/*" onChange={e => handleFileChange(e, setOgImageFile, setOgImagePreview)} className="form-input text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer" />
                {ogImagePreview && (
                  <div className="mt-2 relative inline-block">
                    <img src={ogImagePreview} alt="OG Preview" className="h-16 w-auto rounded-lg border border-border object-cover" />
                    <button onClick={() => { setOgImageFile(null); setOgImagePreview(null); }} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center text-xs"><X className="w-3 h-3" /></button>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className="form-input">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Category</label>
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input">
                <option value="">Select Category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          {/* Row 3 - Module */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Module</label>
              <select value={module} onChange={e => setModule(e.target.value)} className="form-input">
                <option value="all">All</option>
                <option value="blog">Blog</option>
                <option value="pages">Pages</option>
                <option value="services">Services</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: SEO Details */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3.5" style={{ backgroundColor: "hsl(174, 42%, 41%)" }}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">SEO Details</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Meta Title</label>
              <textarea value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="SEO meta title" rows={2} className="form-input resize-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Meta Keyword</label>
              <textarea value={metaKeyword} onChange={e => setMetaKeyword(e.target.value)} placeholder="keyword1, keyword2, ..." rows={2} className="form-input resize-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Meta Description</label>
              <textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} placeholder="Brief description for search engines" rows={2} className="form-input resize-none text-sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Description */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3.5" style={{ backgroundColor: "hsl(174, 42%, 41%)" }}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Description</h2>
        </div>
        <div className="p-6">
          <div className="min-h-[300px] border border-border rounded-xl overflow-hidden">
            <JoditEditor
              ref={editorRef}
              value={description}
              config={editorConfig}
              onBlur={(newContent) => setDescription(newContent)}
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-center pb-6">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-10 py-3 rounded-xl border-2 border-primary text-primary font-semibold text-sm hover:bg-primary hover:text-primary-foreground transition-all duration-200 disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {isNew ? "Create Blog" : "Update Blog"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
