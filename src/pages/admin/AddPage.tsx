import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Upload, X } from "lucide-react";
import Swal from "sweetalert2";
import JoditEditor from "jodit-react";

export default function AddPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("active");
  const [image, setImage] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [module, setModule] = useState("all");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeyword, setMetaKeyword] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [showFlightForm, setShowFlightForm] = useState(true);

  const editorConfig = useMemo(() => ({ readonly: false, height: 400, toolbarAdaptive: false }), []);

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
    await supabase.from("pages").insert({
      title: title.trim(), slug: finalSlug, status,
      image: image || null, og_image: ogImage || null, module,
      meta_title: metaTitle || null, meta_keyword: metaKeyword || null,
      meta_description: metaDesc || null, content: description, author_id: user?.id,
      show_flight_form: showFlightForm,
    } as any);
    setSaving(false);
    navigate("/admin/pages");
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
        <h1 className="font-display text-2xl font-bold text-foreground">Add New Page</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/pages")} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <input type="text" placeholder="Page title" value={title} onChange={e => { setTitle(e.target.value); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input text-lg font-semibold" />
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Description</p>
            <JoditEditor value={description} config={editorConfig} onBlur={c => setDescription(c)} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Settings</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Slug</label><input type="text" placeholder="Page Slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input text-sm" /></div>
            <FileUploadField label="Image" value={image} onChange={setImage} uploading={uploadingImage} setUploading={setUploadingImage} />
            <FileUploadField label="OG Image" value={ogImage} onChange={setOgImage} uploading={uploadingOg} setUploading={setUploadingOg} />
            <div><label className="text-xs font-medium text-foreground mb-1 block">Status</label><select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Module</label><select value={module} onChange={e => setModule(e.target.value)} className="form-input text-sm"><option value="all">All</option><option value="flights">Flights</option><option value="holidays">Holidays</option><option value="hotels">Hotels</option><option value="visa">Visa</option></select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Show Flight Search Form</label><select value={showFlightForm ? "yes" : "no"} onChange={e => setShowFlightForm(e.target.value === "yes")} className="form-input text-sm"><option value="yes">Yes</option><option value="no">No</option></select></div>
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
