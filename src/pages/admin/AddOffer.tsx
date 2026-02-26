import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Swal from "sweetalert2";
import JoditEditor from "jodit-react";

type Category = { id: string; name: string };

export default function AddOffer() {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [offerUrl, setOfferUrl] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("offer_categories").select("id,name").order("name").then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  const handleNameChange = (v: string) => {
    setName(v);
    setSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 1024 * 1024) {
      Swal.fire({ icon: "error", title: "File too large", text: "Max 1MB allowed" });
      e.target.value = "";
      return;
    }
    setImage(f);
  };

  const uploadImage = async (file: File) => {
    const ext = file.name.split(".").pop();
    const path = `offers/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("page-assets").upload(path, file);
    if (error) return null;
    const { data } = supabase.storage.from("page-assets").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Offer name is required" }); return; }
    if (!categoryId) { Swal.fire({ icon: "warning", title: "Category is required" }); return; }

    setSaving(true);
    let imageUrl: string | null = null;
    if (image) imageUrl = await uploadImage(image);

    const finalSlug = slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const { error } = await supabase.from("offers").insert({
      name: name.trim(),
      slug: finalSlug,
      offer_url: offerUrl.trim() || null,
      image: imageUrl,
      coupon_code: couponCode.trim() || null,
      category_id: categoryId,
      short_description: shortDesc.trim() || null,
      long_description: longDesc || null,
    });

    setSaving(false);
    if (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message });
    } else {
      Swal.fire({ icon: "success", title: "Offer added!", timer: 1500, showConfirmButton: false });
      navigate("/admin/offers");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Add New Offer</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/offers")} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-5 max-w-3xl">
        {/* Offer Name */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Offer Name <span className="text-destructive">*</span></label>
          <input type="text" placeholder="Enter Offer name" value={name} onChange={e => handleNameChange(e.target.value)} className="form-input" />
        </div>

        {/* Slug */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Offer Slug</label>
          <input type="text" placeholder="offer-slug" value={slug} onChange={e => setSlug(e.target.value)} className="form-input" />
        </div>

        {/* Offer URL */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Offer URL</label>
          <input type="text" placeholder="https://..." value={offerUrl} onChange={e => setOfferUrl(e.target.value)} className="form-input" />
        </div>

        {/* Image */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Image <span className="text-muted-foreground">(Max 1MB)</span></label>
          <input type="file" accept="image/*" onChange={handleImageChange} className="form-input" />
        </div>

        {/* Coupon Code */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Coupon Code</label>
          <input type="text" placeholder="Enter Coupon Code" value={couponCode} onChange={e => setCouponCode(e.target.value)} className="form-input" />
        </div>

        {/* Category */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Category <span className="text-destructive">*</span></label>
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input">
            <option value="">--Select--</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* Short Description */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Short Description</label>
          <textarea placeholder="Short description" value={shortDesc} onChange={e => setShortDesc(e.target.value)} rows={3} className="form-input" />
        </div>

        {/* Long Description */}
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Long Description</label>
          <JoditEditor ref={editorRef} value={longDesc} onBlur={v => setLongDesc(v)} config={{ readonly: false, height: 300 }} />
        </div>
      </div>
    </div>
  );
}
