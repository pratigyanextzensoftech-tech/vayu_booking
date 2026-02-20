import { useState, useRef, useEffect, useCallback } from "react";
import SignaturePad from "signature_pad";
import Layout from "@/components/Layout";
import FlatpickrInput from "@/components/FlatpickrInput";
import { supabase } from "@/integrations/supabase/client";
import {
  User, Mail, Phone, Globe, MapPin, Plane, Palmtree, Hotel, CreditCard,
  Navigation, Send, RotateCcw, CheckCircle, AlertCircle, PenLine, FileText, Shield
} from "lucide-react";

const NATIONALITIES = [
  "Indian", "Pakistani", "Bangladeshi", "Nepali", "Sri Lankan",
  "British", "American", "Canadian", "Australian", "German", "French",
  "Emirati", "Singaporean", "Malaysian", "Other",
];

const TRAVEL_TYPES = [
  { value: "flight", label: "Flight", icon: Plane },
  { value: "holiday", label: "Holiday Package", icon: Palmtree },
  { value: "visa", label: "Visa", icon: CreditCard },
  { value: "hotel", label: "Hotel", icon: Hotel },
];

type FormState = {
  name: string; email: string; phone: string; alternate_phone: string;
  nationality: string; address: string;
  travel_type: string; origin: string; destination: string;
  departure_date: string; return_date: string; num_travelers: string; notes: string;
  terms_agreed: boolean;
};

const INITIAL: FormState = {
  name: "", email: "", phone: "", alternate_phone: "",
  nationality: "", address: "",
  travel_type: "", origin: "", destination: "",
  departure_date: "", return_date: "", num_travelers: "1", notes: "",
  terms_agreed: false,
};

export default function SignatureFormPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>("");
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sigPadRef = useRef<SignaturePad | null>(null);

  // Init SignaturePad
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;

    const resizeCanvas = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(ratio, ratio);
      sigPadRef.current?.clear();
    };

    sigPadRef.current = new SignaturePad(canvas, {
      backgroundColor: "rgba(255,255,255,0)",
      penColor: "#1e3a8a",
      minWidth: 1.5,
      maxWidth: 3,
    });

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  const set = (k: keyof FormState, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const clearSignature = () => {
    sigPadRef.current?.clear();
    setSignatureDataUrl("");
    setSignatureSaved(false);
  };

  const saveSignature = () => {
    if (!sigPadRef.current || sigPadRef.current.isEmpty()) {
      setErrors((e) => ({ ...e, signature: "Please draw your signature first" }));
      return;
    }
    const dataUrl = sigPadRef.current.toDataURL("image/png");
    setSignatureDataUrl(dataUrl);
    setSignatureSaved(true);
    setErrors((e) => { const ne = { ...e }; delete ne.signature; return ne; });
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Valid email required";
    if (!form.phone.match(/^[0-9+\-\s]{8,15}$/)) e.phone = "Valid phone required";
    if (!form.nationality) e.nationality = "Nationality is required";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.travel_type) e.travel_type = "Please select travel type";
    if (!form.origin.trim()) e.origin = "Origin is required";
    if (!form.destination.trim()) e.destination = "Destination is required";
    if (!form.departure_date) e.departure_date = "Departure date is required";
    if (!form.terms_agreed) e.terms_agreed = "You must agree to the terms";
    if (!signatureSaved || !signatureDataUrl) e.signature = "Signature is required before submission";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) {
      // Scroll to first error
      setTimeout(() => {
        const el = document.querySelector("[data-error]");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      return;
    }

    setLoading(true);
    try {
      // Get IP
      let ip = "";
      try {
        const r = await fetch("https://api.ipify.org?format=json");
        const d = await r.json();
        ip = d.ip;
      } catch {}

      const { error } = await supabase.from("signature_forms" as any).insert({
        name: form.name,
        email: form.email,
        phone: form.phone,
        alternate_phone: form.alternate_phone || null,
        nationality: form.nationality,
        address: form.address,
        travel_type: form.travel_type,
        origin: form.origin,
        destination: form.destination,
        departure_date: form.departure_date,
        return_date: form.return_date || null,
        num_travelers: parseInt(form.num_travelers),
        notes: form.notes || null,
        terms_agreed: form.terms_agreed,
        signature_image: signatureDataUrl,
        ip_address: ip,
        status: "new",
      });

      if (error) throw error;

      // Trigger email notification (non-blocking)
      supabase.functions.invoke("notify-signature-form", {
        body: { name: form.name, email: form.email, travel_type: form.travel_type, signature: signatureDataUrl },
      }).catch(() => {});

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setSubmitError(err?.message || "Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const returnMinDate = form.departure_date
    ? (() => { const d = new Date(form.departure_date); d.setDate(d.getDate() + 1); return d; })()
    : "today";

  if (success) {
    return (
      <Layout title="Booking Authorization Form | Vayu Travels" description="Digital consent and booking authorization form">
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4 pt-24 pb-16">
          <div className="max-w-lg w-full text-center">
            <div className="w-24 h-24 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-secondary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-3">Successfully Submitted!</h1>
            <p className="text-muted-foreground text-lg mb-2">Your form has been submitted successfully with signature.</p>
            <p className="text-muted-foreground text-sm mb-8">Our team will review your booking authorization and contact you within 24 hours.</p>
            <div className="bg-card rounded-2xl border border-border p-5 mb-8 text-left">
              <h3 className="font-semibold text-foreground mb-3 text-sm uppercase tracking-wide">Submission Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{form.name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Travel Type</span><span className="font-medium capitalize">{form.travel_type}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Route</span><span className="font-medium">{form.origin} → {form.destination}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Departure</span><span className="font-medium">{form.departure_date}</span></div>
              </div>
            </div>
            <button
              onClick={() => { setForm(INITIAL); setSignatureDataUrl(""); setSignatureSaved(false); setSuccess(false); sigPadRef.current?.clear(); }}
              className="px-8 py-3.5 rounded-xl font-semibold bg-cta-gradient text-cta-foreground shadow-cta hover:scale-105 transition-transform"
            >
              Submit Another Form
            </button>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout
      title="Booking Authorization Form | Vayu Travels"
      description="Fill your travel details and provide a digital signature to authorize your booking with Vayu Travels."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-12">
        <div className="container-site text-center">
          <div className="badge-teal mx-auto mb-3 w-fit">
            <PenLine className="w-3.5 h-3.5" />
            Digital Authorization Form
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Booking <span className="text-cta">Authorization</span>
          </h1>
          <p className="text-white/80 text-base md:text-lg max-w-2xl mx-auto">
            Fill in your travel details and add your digital signature to authorize your booking.
          </p>
        </div>
      </section>

      <section className="section-pad bg-muted/40">
        <div className="container-site max-w-4xl">
          <form onSubmit={handleSubmit} noValidate className="space-y-8">

            {/* ── SECTION 1: Personal Details ── */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-primary/5">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">1</div>
                <h2 className="font-display font-bold text-foreground text-lg">Personal Details</h2>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div data-error={errors.name ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-primary" /> Full Name *</span>
                  </label>
                  <input type="text" placeholder="John Doe" value={form.name} onChange={(e) => set("name", e.target.value)}
                    className={`form-input ${errors.name ? "border-destructive" : ""}`} />
                  {errors.name && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
                </div>

                {/* Email */}
                <div data-error={errors.email ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-primary" /> Email Address *</span>
                  </label>
                  <input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => set("email", e.target.value)}
                    className={`form-input ${errors.email ? "border-destructive" : ""}`} />
                  {errors.email && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email}</p>}
                </div>

                {/* Phone */}
                <div data-error={errors.phone ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-primary" /> Mobile Number *</span>
                  </label>
                  <input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set("phone", e.target.value)}
                    className={`form-input ${errors.phone ? "border-destructive" : ""}`} />
                  {errors.phone && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
                </div>

                {/* Alternate Phone */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-muted-foreground" /> Alternate Number <span className="text-muted-foreground text-xs">(optional)</span></span>
                  </label>
                  <input type="tel" placeholder="+91 98765 43210" value={form.alternate_phone} onChange={(e) => set("alternate_phone", e.target.value)}
                    className="form-input" />
                </div>

                {/* Nationality */}
                <div data-error={errors.nationality ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-primary" /> Nationality *</span>
                  </label>
                  <select value={form.nationality} onChange={(e) => set("nationality", e.target.value)}
                    className={`form-input appearance-none ${errors.nationality ? "border-destructive" : ""}`}>
                    <option value="">Select nationality</option>
                    {NATIONALITIES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  {errors.nationality && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.nationality}</p>}
                </div>

                {/* Address */}
                <div className="sm:col-span-2" data-error={errors.address ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" /> Address *</span>
                  </label>
                  <textarea rows={3} placeholder="House/Flat No., Street, City, State, PIN" value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                    className={`form-input resize-none ${errors.address ? "border-destructive" : ""}`} />
                  {errors.address && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.address}</p>}
                </div>
              </div>
            </div>

            {/* ── SECTION 2: Travel Details ── */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-primary/5">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">2</div>
                <h2 className="font-display font-bold text-foreground text-lg">Travel Details</h2>
              </div>
              <div className="p-6 space-y-5">
                {/* Travel Type */}
                <div data-error={errors.travel_type ? true : undefined}>
                  <label className="block text-sm font-medium text-foreground mb-2">Travel Type *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {TRAVEL_TYPES.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => set("travel_type", value)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                          form.travel_type === value
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs font-semibold">{label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.travel_type && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.travel_type}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Origin */}
                  <div data-error={errors.origin ? true : undefined}>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      <span className="flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-primary" /> Origin / From *</span>
                    </label>
                    <input type="text" placeholder="e.g. Delhi, India" value={form.origin} onChange={(e) => set("origin", e.target.value)}
                      className={`form-input ${errors.origin ? "border-destructive" : ""}`} />
                    {errors.origin && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.origin}</p>}
                  </div>

                  {/* Destination */}
                  <div data-error={errors.destination ? true : undefined}>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      <span className="flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-primary rotate-180" /> Destination / To *</span>
                    </label>
                    <input type="text" placeholder="e.g. Dubai, UAE" value={form.destination} onChange={(e) => set("destination", e.target.value)}
                      className={`form-input ${errors.destination ? "border-destructive" : ""}`} />
                    {errors.destination && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.destination}</p>}
                  </div>

                  {/* Departure Date */}
                  <div data-error={errors.departure_date ? true : undefined}>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Departure Date *</label>
                    <FlatpickrInput
                      value={form.departure_date}
                      onChange={(val) => { set("departure_date", val); if (form.return_date && form.return_date <= val) set("return_date", ""); }}
                      minDate="today"
                      placeholder="Select departure date"
                      hasError={!!errors.departure_date}
                    />
                    {errors.departure_date && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.departure_date}</p>}
                  </div>

                  {/* Return Date */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Return Date <span className="text-muted-foreground text-xs">(optional)</span></label>
                    <FlatpickrInput
                      key={form.departure_date}
                      value={form.return_date}
                      onChange={(val) => set("return_date", val)}
                      minDate={returnMinDate}
                      placeholder="Select return date"
                    />
                  </div>

                  {/* Number of Travelers */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Number of Travelers *</label>
                    <select value={form.num_travelers} onChange={(e) => set("num_travelers", e.target.value)} className="form-input appearance-none">
                      {[1,2,3,4,5,6,7,8,9,10].map((n) => <option key={n} value={n}>{n} {n === 1 ? "Traveler" : "Travelers"}</option>)}
                    </select>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Message / Notes <span className="text-muted-foreground text-xs">(optional)</span></label>
                    <textarea rows={3} placeholder="Special requirements, preferences..." value={form.notes}
                      onChange={(e) => set("notes", e.target.value)} className="form-input resize-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 3: Declaration ── */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-primary/5">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">3</div>
                <h2 className="font-display font-bold text-foreground text-lg">Declaration</h2>
              </div>
              <div className="p-6 space-y-4">
                {/* Declaration text */}
                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-5">
                  <div className="flex gap-3">
                    <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground mb-2 text-sm">Declaration Statement</p>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        I hereby confirm that all the above information provided is true, correct, and complete to the best of my knowledge. I authorize Vayu Travels and its representatives to process my booking, visa application, or travel arrangement as requested. I understand that any false information may result in cancellation of my booking without refund.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Terms checkbox */}
                <div data-error={errors.terms_agreed ? true : undefined}>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative mt-0.5">
                      <input
                        type="checkbox"
                        checked={form.terms_agreed}
                        onChange={(e) => set("terms_agreed", e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        onClick={() => set("terms_agreed", !form.terms_agreed)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
                          form.terms_agreed ? "bg-primary border-primary" : "border-border group-hover:border-primary"
                        } ${errors.terms_agreed ? "border-destructive" : ""}`}
                      >
                        {form.terms_agreed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                      </div>
                    </div>
                    <span className="text-sm text-foreground leading-relaxed">
                      I agree to the{" "}
                      <a href="/terms" target="_blank" className="text-primary underline font-medium">Terms & Conditions</a>
                      {" "}and{" "}
                      <a href="/privacy-policy" target="_blank" className="text-primary underline font-medium">Privacy Policy</a>
                      {" "}of Vayu Travels. *
                    </span>
                  </label>
                  {errors.terms_agreed && <p className="text-destructive text-xs mt-1 flex items-center gap-1 ml-8"><AlertCircle className="w-3 h-3" />{errors.terms_agreed}</p>}
                </div>
              </div>
            </div>

            {/* ── SECTION 4: Digital Signature ── */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden" data-error={errors.signature ? true : undefined}>
              <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-primary/5">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">4</div>
                <h2 className="font-display font-bold text-foreground text-lg">Digital Signature</h2>
                {signatureSaved && (
                  <span className="ml-auto flex items-center gap-1.5 text-secondary text-xs font-semibold bg-secondary/10 px-3 py-1 rounded-full border border-secondary/30">
                    <CheckCircle className="w-3.5 h-3.5" /> Signature Saved
                  </span>
                )}
              </div>
              <div className="p-6">
                <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
                  <PenLine className="w-4 h-4 text-primary" />
                  Draw your signature below using mouse or touch. Click <strong>Save Signature</strong> when done.
                </p>

                {/* Signature canvas area */}
                <div className={`relative rounded-xl border-2 border-dashed transition-colors duration-200 overflow-hidden ${
                  errors.signature ? "border-destructive bg-destructive/5" : signatureSaved ? "border-secondary/60 bg-secondary/5" : "border-border bg-card hover:border-primary/50"
                }`}
                  style={{ height: "220px" }}>
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full touch-none"
                    style={{ cursor: "crosshair" }}
                  />
                  {!signatureSaved && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <p className="text-muted-foreground/40 text-sm select-none">Sign here →</p>
                    </div>
                  )}
                </div>

                {errors.signature && (
                  <p className="text-destructive text-xs mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />{errors.signature}
                  </p>
                )}

                {/* Signature saved preview */}
                {signatureSaved && signatureDataUrl && (
                  <div className="mt-3 p-3 bg-secondary/10 rounded-xl border border-secondary/30">
                    <p className="text-xs text-secondary font-medium mb-2 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Signature captured — this will be submitted with your form
                    </p>
                    <img src={signatureDataUrl} alt="Your signature" className="h-12 object-contain" />
                  </div>
                )}

                {/* Controls */}
                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-border text-muted-foreground hover:border-destructive hover:text-destructive transition-all duration-200 text-sm font-semibold"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Clear Signature
                  </button>
                  <button
                    type="button"
                    onClick={saveSignature}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 text-sm font-semibold shadow-sm hover:shadow-md"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Save Signature
                  </button>
                </div>
              </div>
            </div>

            {/* ── Security note ── */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <Shield className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-sm text-foreground/70">
                Your data is encrypted and securely transmitted. Signature is stored as a secure image and cannot be altered.
              </p>
            </div>

            {/* ── Submit Error ── */}
            {submitError && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/30">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                <p className="text-sm text-destructive">{submitError}</p>
              </div>
            )}

            {/* ── Submit Button ── */}
            <button
              type="submit"
              disabled={loading || !signatureSaved}
              className={`w-full py-4 rounded-xl font-display font-bold text-base flex items-center justify-center gap-3 transition-all duration-200 ${
                signatureSaved
                  ? "bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.01]"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              } disabled:opacity-70`}
            >
              <Send className="w-5 h-5" />
              {loading ? "Submitting..." : signatureSaved ? "Submit Authorization Form" : "Save Signature to Enable Submission"}
            </button>

            {!signatureSaved && (
              <p className="text-center text-sm text-muted-foreground">
                ↑ Please draw and save your signature above to enable form submission.
              </p>
            )}

          </form>
        </div>
      </section>
    </Layout>
  );
}
