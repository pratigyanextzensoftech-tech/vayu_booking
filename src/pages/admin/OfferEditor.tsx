import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import Swal from "sweetalert2";
import JoditEditor from "jodit-react";
import { Upload, X } from "lucide-react";

export type OfferData = {
  id: string; name: string; slug: string; offer_url: string | null; image: string | null;
  coupon_code: string | null; category_id: string | null; short_description: string | null;
  long_description: string | null; status: string; created_at: string; updated_at: string;
};

type Category = { id: string; name: string };

export function OfferEditor({ offerToEdit, onDone }: { offerToEdit?: OfferData | null; onDone: () => void }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [offerUrl, setOfferUrl] = useState("");
  const [image, setImage] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [status, setStatus] = useState("active");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showFlightForm, setShowFlightForm] = useState(true);
  const isNew = !offerToEdit?.id;
  const editorConfig = useMemo(() => ({ readonly: false, height: 300, toolbarAdaptive: false }), []);

  useEffect(() => {
    supabase.from("offer_categories").select("id,name").order("name").then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  useEffect(() => {
    if (offerToEdit?.id) {
      setName(offerToEdit.name);
      setSlug(offerToEdit.slug);
      setOfferUrl(offerToEdit.offer_url ?? "");
      setImage(offerToEdit.image ?? "");
      setCouponCode(offerToEdit.coupon_code ?? "");
      setCategoryId(offerToEdit.category_id ?? "");
      setShortDesc(offerToEdit.short_description ?? "");
      setLongDesc(offerToEdit.long_description ?? "");
      setStatus(offerToEdit.status);
      setShowFlightForm((offerToEdit as any).show_flight_form ?? true);
    }
  }, [offerToEdit]);

  const handleFileUpload = async (file: File, setUrl: (u: string) => void, setUploading: (v: boolean) => void) => {
    if (file.size > 1024 * 1024) { Swal.fire({ icon: "error", title: "File too large" }); return; }
    setUploading(true);
    const path = `offers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("page-assets").upload(path, file);
    if (error) Swal.fire({ icon: "error", title: "Upload failed", text: error.message });
    else { const { data } = supabase.storage.from("page-assets").getPublicUrl(path); setUrl(data.publicUrl); }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Offer name is required" }); return; }
    if (!categoryId) { Swal.fire({ icon: "warning", title: "Category is required" }); return; }

    setSaving(true);
    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const payload: any = {
      name: name.trim(),
      slug: finalSlug,
      offer_url: offerUrl.trim() || null,
      image: image || null,
      coupon_code: couponCode.trim() || null,
      category_id: categoryId,
      short_description: shortDesc.trim() || null,
      long_description: longDesc || null,
      status,
      show_flight_form: showFlightForm,
    };

    if (isNew) {
      const { error } = await supabase.from("offers").insert(payload);
      if (error) { Swal.fire({ icon: "error", title: "Error", text: error.message }); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("offers").update(payload).eq("id", offerToEdit!.id);
      if (error) { Swal.fire({ icon: "error", title: "Error", text: error.message }); setSaving(false); return; }
    }
    setSaving(false);
    onDone();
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
        <h1 className="font-display text-2xl font-bold text-foreground">{isNew ? "Add Offer" : "Edit Offer"}</h1>
        <div className="flex items-center gap-3">
          <button onClick={onDone} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">{saving ? "Saving…" : "Submit"}</button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - 2 cols */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            <div><label className="text-xs font-medium text-foreground mb-1 block">Offer Name <span className="text-destructive">*</span></label><input type="text" placeholder="Enter Offer name" value={name} onChange={e => { setName(e.target.value); if (isNew) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Offer Slug</label><input type="text" placeholder="offer-slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input text-sm" /></div>
            <FileUploadField label="Image" value={image} onChange={setImage} uploading={uploadingImage} setUploading={setUploadingImage} />
            <div><label className="text-xs font-medium text-foreground mb-1 block">Category <span className="text-destructive">*</span></label><select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input text-sm"><option value="">Select Some Options</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Offer URL</label><input type="text" placeholder="https://..." value={offerUrl} onChange={e => setOfferUrl(e.target.value)} className="form-input text-sm" /></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Short Description</p><textarea placeholder="Short description" value={shortDesc} onChange={e => setShortDesc(e.target.value)} rows={3} className="form-input text-sm" /></div>
          <div className="bg-card border border-border rounded-2xl p-4"><p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Long Description</p><JoditEditor value={longDesc} config={editorConfig} onBlur={c => setLongDesc(c)} /></div>
        </div>
        {/* Sidebar - 1 col */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Additional</p>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Coupon Code</label><input type="text" placeholder="Enter Coupon Code" value={couponCode} onChange={e => setCouponCode(e.target.value)} className="form-input text-sm" /></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Status</label><select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
            <div><label className="text-xs font-medium text-foreground mb-1 block">Show Flight Search Form</label><select value={showFlightForm ? "yes" : "no"} onChange={e => setShowFlightForm(e.target.value === "yes")} className="form-input text-sm"><option value="yes">Yes</option><option value="no">No</option></select></div>
          </div>
        </div>
      </div>
    </div>
  );
}
