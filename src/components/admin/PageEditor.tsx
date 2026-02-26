import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  Paragraph,
  Heading,
  List,
  Alignment,
  Table,
  TableToolbar,
  MediaEmbed,
  BlockQuote,
  Indent,
  Font,
  Image,
  ImageUpload,
  ImageToolbar,
  ImageCaption,
  ImageStyle,
  ImageResize,
  Base64UploadAdapter,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";
import Swal from "sweetalert2";
import { ArrowLeft, Save, Loader2, Upload, X } from "lucide-react";

type Page = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  meta_keyword: string | null;
  content: any;
  image: string | null;
  og_image: string | null;
  module: string;
  created_at: string;
  updated_at: string;
};

interface PageEditorProps {
  page?: Page;
  isNew: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB

export default function PageEditor({ page, isNew, onClose, onSaved }: PageEditorProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("active");
  const [module, setModule] = useState("all");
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
    if (page && !isNew) {
      setTitle(page.title);
      setSlug(page.slug);
      setStatus(page.status === "published" ? "active" : page.status === "draft" ? "inactive" : page.status);
      setModule((page as any).module || "all");
      setMetaTitle(page.meta_title ?? "");
      setMetaKeyword((page as any).meta_keyword ?? "");
      setMetaDesc(page.meta_description ?? "");
      setDescription(typeof page.content === "string" ? page.content : "");
      setImagePreview((page as any).image ?? null);
      setOgImagePreview((page as any).og_image ?? null);
    }
  }, [page, isNew]);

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
      const url = await uploadFile(imageFile, "images");
      if (url) imageUrl = url;
    }
    if (ogImageFile) {
      const url = await uploadFile(ogImageFile, "og-images");
      if (url) ogImageUrl = url;
    }

    const dbStatus = status === "active" ? "published" : "draft";

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      status: dbStatus,
      meta_title: metaTitle || null,
      meta_description: metaDesc || null,
      meta_keyword: metaKeyword || null,
      content: description,
      image: imageUrl || null,
      og_image: ogImageUrl || null,
      module: module,
      author_id: user?.id,
    };

    let error;
    if (isNew) {
      ({ error } = await supabase.from("pages").insert(payload));
    } else if (page?.id) {
      ({ error } = await supabase.from("pages").update(payload).eq("id", page.id));
    }

    setSaving(false);

    if (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message, confirmButtonColor: "hsl(var(--primary))" });
      return;
    }

    await Swal.fire({ icon: "success", title: "Success!", text: isNew ? "Page created successfully." : "Page updated successfully.", confirmButtonColor: "hsl(var(--primary))", timer: 2000, showConfirmButton: false });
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
            {isNew ? "Add New Page" : "Edit Page"}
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
              <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)} placeholder="Enter page title" className="form-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Slug <span className="text-destructive">*</span></label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)} placeholder="auto-generated-slug" className="form-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Image <span className="text-muted-foreground text-[10px]">(Max 1MB)</span></label>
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

      {/* Section 2: Description */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3.5" style={{ backgroundColor: "hsl(174, 42%, 41%)" }}>
          <h2 className="text-sm font-semibold uppercase tracking-wide">Description</h2>
        </div>
        <div className="p-6">
          <div className="min-h-[300px] border border-border rounded-xl overflow-hidden ck-editor-wrapper">
            <CKEditor
              editor={ClassicEditor}
              data={description}
              onChange={(_event, editor) => setDescription(editor.getData())}
              config={{
                plugins: [
                  Essentials, Bold, Italic, Underline, Strikethrough, Link, Paragraph,
                  Heading, List, Alignment, Table, TableToolbar, MediaEmbed,
                  BlockQuote, Indent, Font, Image, ImageUpload, ImageToolbar,
                  ImageCaption, ImageStyle, ImageResize, Base64UploadAdapter,
                ],
                toolbar: {
                  items: [
                    "heading", "|",
                    "bold", "italic", "underline", "strikethrough", "|",
                    "fontSize", "fontColor", "|",
                    "alignment", "|",
                    "bulletedList", "numberedList", "|",
                    "outdent", "indent", "|",
                    "link", "uploadImage", "insertTable", "blockQuote", "mediaEmbed", "|",
                    "undo", "redo",
                  ],
                },
                table: {
                  contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
                },
                image: {
                  toolbar: [
                    "imageTextAlternative", "imageStyle:inline", "imageStyle:block", "imageStyle:side",
                  ],
                },
              }}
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
              {isNew ? "Create Page" : "Update Page"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
