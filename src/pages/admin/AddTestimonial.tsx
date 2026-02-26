import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Swal from "sweetalert2";

export default function AddTestimonial() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState("1");
  const [module, setModule] = useState("B2C");
  const [profile, setProfile] = useState<File | null>(null);
  const [testimonialImage, setTestimonialImage] = useState<File | null>(null);
  const [type, setType] = useState("Testimonial");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File | null) => void) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 1024 * 1024) {
      Swal.fire({ icon: "error", title: "File too large", text: "Max 1MB allowed" });
      e.target.value = "";
      return;
    }
    setter(f);
  };

  const uploadFile = async (file: File, folder: string) => {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("page-assets").upload(path, file);
    if (error) return null;
    return supabase.storage.from("page-assets").getPublicUrl(path).data.publicUrl;
  };

  const handleSubmit = async () => {
    if (!name.trim()) { Swal.fire({ icon: "warning", title: "Name is required" }); return; }
    setSaving(true);

    let profileUrl: string | null = null;
    let imageUrl: string | null = null;
    if (profile) profileUrl = await uploadFile(profile, "testimonials/profiles");
    if (testimonialImage) imageUrl = await uploadFile(testimonialImage, "testimonials/images");

    const { error } = await supabase.from("testimonials").insert({
      name: name.trim(),
      company_name: companyName.trim() || null,
      designation: designation.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
      rating: parseInt(rating),
      module,
      profile_image: profileUrl,
      testimonial_image: imageUrl,
      type,
      description: description.trim() || null,
    });

    setSaving(false);
    if (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message });
    } else {
      Swal.fire({ icon: "success", title: "Testimonial added!", timer: 1500, showConfirmButton: false });
      navigate("/admin/testimonials");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Add Testimonial</h1>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/admin/testimonials")} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 uppercase tracking-wide">
            {saving ? "Saving…" : "Submit"}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-5 max-w-3xl">
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Testimonial Name <span className="text-destructive">*</span></label>
          <input type="text" placeholder="Enter Testimonial Name" value={name} onChange={e => setName(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Company Name</label>
          <input type="text" placeholder="Enter Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Designation</label>
          <input type="text" placeholder="Enter Designation" value={designation} onChange={e => setDesignation(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Phone</label>
          <input type="text" placeholder="Enter Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Testimonial Email</label>
          <input type="email" placeholder="Enter Email Address" value={email} onChange={e => setEmail(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Testimonial Rating</label>
          <select value={rating} onChange={e => setRating(e.target.value)} className="form-input">
            <option value="1">1 Star</option>
            <option value="2">2 Star</option>
            <option value="3">3 Star</option>
            <option value="4">4 Star</option>
            <option value="5">5 Star</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Module</label>
          <select value={module} onChange={e => setModule(e.target.value)} className="form-input">
            <option value="B2C">B2C</option>
            <option value="B2B">B2B</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Profile</label>
          <input type="file" accept="image/*" onChange={e => handleFile(e, setProfile)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Testimonial Image</label>
          <input type="file" accept="image/*" onChange={e => handleFile(e, setTestimonialImage)} className="form-input" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="form-input">
            <option value="Testimonial">Testimonial</option>
            <option value="Review">Review</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Description</label>
          <textarea placeholder="Enter description" value={description} onChange={e => setDescription(e.target.value)} rows={4} className="form-input" />
        </div>
      </div>
    </div>
  );
}
