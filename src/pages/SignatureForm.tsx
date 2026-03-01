import { useState, useRef, useEffect } from "react";
import SignaturePad from "signature_pad";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, CheckCircle, RotateCcw, Send, CreditCard, Wifi } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { generateReferenceNumber, generateTransactionRefId, generateChecksum, getDeviceInfo } from "@/lib/signatureUtils";

/* ── Card brand configs ──────────────────────────────────── */
const CARD_BRAND_CONFIG: Record<string, {
  gradient: string; logo: string; chipColor: string; textColor: string;
}> = {
  "Visa": {
    gradient: "linear-gradient(135deg, #1a1f71 0%, #1565c0 50%, #0d47a1 100%)",
    logo: "VISA",
    chipColor: "#FFD700",
    textColor: "#fff",
  },
  "Mastercard": {
    gradient: "linear-gradient(135deg, #1b1b2f 0%, #e53935 50%, #b71c1c 100%)",
    logo: "MC",
    chipColor: "#FFD700",
    textColor: "#fff",
  },
  "American Express": {
    gradient: "linear-gradient(135deg, #006fcf 0%, #00a0dc 60%, #0078d4 100%)",
    logo: "AMEX",
    chipColor: "#C0C0C0",
    textColor: "#fff",
  },
  "Discover": {
    gradient: "linear-gradient(135deg, #ff6600 0%, #ff8c00 60%, #e65100 100%)",
    logo: "DISC",
    chipColor: "#FFD700",
    textColor: "#fff",
  },
  "Diners Club": {
    gradient: "linear-gradient(135deg, #263238 0%, #455a64 60%, #37474f 100%)",
    logo: "DC",
    chipColor: "#C0C0C0",
    textColor: "#fff",
  },
  "JCB": {
    gradient: "linear-gradient(135deg, #1a237e 0%, #43a047 50%, #e53935 100%)",
    logo: "JCB",
    chipColor: "#FFD700",
    textColor: "#fff",
  },
  "UnionPay": {
    gradient: "linear-gradient(135deg, #c62828 0%, #b71c1c 50%, #7f0000 100%)",
    logo: "UP",
    chipColor: "#FFD700",
    textColor: "#fff",
  },
};

const DEFAULT_CARD = {
  gradient: "linear-gradient(135deg, hsl(213,70%,28%) 0%, hsl(213,70%,44%) 60%, hsl(213,88%,52%) 100%)",
  logo: "CARD",
  chipColor: "#FFD700",
  textColor: "#fff",
};

function formatCardNumber(n: string) {
  const clean = n.replace(/\D/g, "").padEnd(16, "•");
  return [clean.slice(0,4), clean.slice(4,8), clean.slice(8,12), clean.slice(12,16)].join("  ");
}

/* ── Realistic 3D Card Preview ───────────────────────────── */
function CardPreview({ form }: { form: FormState }) {
  const [flipped, setFlipped] = useState(false);
  const brand = CARD_BRAND_CONFIG[form.card_type] ?? DEFAULT_CARD;
  const displayNumber = formatCardNumber(form.card_number);
  const holderName = form.name.trim() || "CARD HOLDER NAME";
  const expiry = `${form.exp_month || "MM"}/${form.exp_year ? form.exp_year.slice(-2) : "YY"}`;
  const cvvDisplay = form.cvv ? "•".repeat(form.cvv.length) : "•••";

  // Flip to back when CVV field is focused — handled by parent via prop
  return (
    <div className="flex flex-col items-center gap-3 py-2 select-none">
      {/* Card 3D flip container */}
      <div
        className="relative cursor-pointer"
        style={{ width: "360px", height: "220px", perspective: "1200px" }}
        onClick={() => setFlipped(f => !f)}
        title="Click to flip"
      >
        <div
          style={{
            width: "100%", height: "100%",
            position: "relative",
            transformStyle: "preserve-3d",
            transition: "transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* ── FRONT ── */}
          <div
            style={{
              position: "absolute", inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              background: brand.gradient,
              borderRadius: "16px",
              boxShadow: "0 24px 60px -10px rgba(0,0,0,0.55), 0 4px 16px -4px rgba(0,0,0,0.3)",
              overflow: "hidden",
              color: brand.textColor,
            }}
          >
            {/* Glossy overlay */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%)",
              pointerEvents: "none",
            }} />
            {/* Circle decorations */}
            <div style={{
              position: "absolute", top: "-40px", right: "-40px",
              width: "200px", height: "200px", borderRadius: "50%",
              background: "rgba(255,255,255,0.07)",
            }} />
            <div style={{
              position: "absolute", bottom: "-60px", left: "-30px",
              width: "220px", height: "220px", borderRadius: "50%",
              background: "rgba(255,255,255,0.05)",
            }} />

            <div style={{ padding: "24px 28px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
              {/* Top row: Wifi + Brand logo */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Wifi size={18} style={{ opacity: 0.7, transform: "rotate(90deg)" }} />
                </div>
                <div style={{
                  fontWeight: 900, fontSize: form.card_type === "American Express" ? "13px" : "22px",
                  letterSpacing: form.card_type === "Visa" ? "6px" : "2px",
                  fontStyle: form.card_type === "Visa" ? "italic" : "normal",
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}>
                  {form.card_type === "Mastercard" ? (
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#eb001b", opacity: 0.9 }} />
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f79e1b", opacity: 0.9, marginLeft: -12 }} />
                    </div>
                  ) : brand.logo}
                </div>
              </div>

              {/* Chip */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44, height: 34, borderRadius: 6,
                  background: `linear-gradient(135deg, ${brand.chipColor} 0%, #c8a200 100%)`,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 0 }}>
                    {[0,1,2,3].map(i => (
                      <div key={i} style={{ border: "0.5px solid rgba(0,0,0,0.15)" }} />
                    ))}
                  </div>
                  <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "1px", background: "rgba(0,0,0,0.15)", transform: "translateY(-50%)" }} />
                </div>
              </div>

              {/* Card Number */}
              <div style={{
                fontSize: "18px", letterSpacing: "3px", fontFamily: "'Courier New', monospace",
                fontWeight: 700, textShadow: "0 2px 6px rgba(0,0,0,0.4)",
                wordBreak: "break-all",
              }}>
                {displayNumber}
              </div>

              {/* Bottom: Name + Expiry */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <div style={{ fontSize: "9px", opacity: 0.65, letterSpacing: "1.5px", marginBottom: 2 }}>CARD HOLDER</div>
                  <div style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {holderName}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "9px", opacity: 0.65, letterSpacing: "1.5px", marginBottom: 2 }}>EXPIRES</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "2px" }}>{expiry}</div>
                </div>
              </div>
            </div>
          </div>

          {/* ── BACK ── */}
          <div
            style={{
              position: "absolute", inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: brand.gradient,
              borderRadius: "16px",
              boxShadow: "0 24px 60px -10px rgba(0,0,0,0.55), 0 4px 16px -4px rgba(0,0,0,0.3)",
              overflow: "hidden",
              color: brand.textColor,
            }}
          >
            {/* Glossy overlay */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)",
              pointerEvents: "none",
            }} />

            <div style={{ paddingTop: "24px" }}>
              {/* Magnetic stripe */}
              <div style={{ height: "44px", background: "linear-gradient(180deg, #1a1a1a 0%, #333 50%, #1a1a1a 100%)", marginBottom: "18px" }} />

              <div style={{ padding: "0 24px" }}>
                {/* Signature strip + CVV */}
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                  <div style={{
                    flex: 1, height: "40px", borderRadius: "4px",
                    background: "repeating-linear-gradient(90deg, #fff 0px, #fff 4px, #e8e8e8 4px, #e8e8e8 8px)",
                    display: "flex", alignItems: "center", padding: "0 12px",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)",
                  }}>
                    <span style={{ fontFamily: "'Courier New', monospace", fontSize: "14px", color: "#333", fontStyle: "italic", letterSpacing: "2px" }}>
                      {holderName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,4)}
                    </span>
                  </div>
                  <div style={{
                    minWidth: "60px", height: "40px", borderRadius: "4px",
                    background: "#fff", display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: "2px",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)",
                  }}>
                    <span style={{ fontSize: "8px", color: "#666", letterSpacing: "1px" }}>CVV</span>
                    <span style={{ fontFamily: "'Courier New', monospace", fontSize: "15px", color: "#111", fontWeight: 700, letterSpacing: "3px" }}>
                      {form.cvv || "•••"}
                    </span>
                  </div>
                </div>

                {/* Info text */}
                <p style={{ fontSize: "9px", opacity: 0.65, lineHeight: 1.5, marginBottom: "14px" }}>
                  This card is property of the issuing bank. If found, please return to the nearest bank branch.
                  Use subject to conditions of agreement.
                </p>

                {/* Brand logo bottom right */}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div style={{
                    fontWeight: 900, fontSize: "16px", letterSpacing: "3px",
                    fontStyle: form.card_type === "Visa" ? "italic" : "normal",
                    opacity: 0.9,
                  }}>
                    {form.card_type === "Mastercard" ? (
                      <div style={{ display: "flex" }}>
                        <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#eb001b", opacity: 0.9 }} />
                        <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#f79e1b", opacity: 0.9, marginLeft: -10 }} />
                      </div>
                    ) : brand.logo}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center", gap: 4 }}>
        <CreditCard size={12} /> Click card to flip &amp; see CVV
      </p>
    </div>
  );
}

const NATIONALITIES = [
  "Indian", "Pakistani", "Bangladeshi", "Nepali", "Sri Lankan",
  "British", "American", "Canadian", "Australian", "German", "French",
  "Emirati", "Singaporean", "Malaysian", "Other",
];

const TRAVEL_TYPES = ["Flight", "Holiday Package", "Visa", "Hotel", "Car Rental", "Cruise"];
const CURRENCIES = ["USD - US Dollar", "INR - Indian Rupee", "AED - UAE Dirham", "EUR - Euro", "GBP - British Pound", "SGD - Singapore Dollar"];
const CARD_TYPES = ["Visa", "Mastercard", "American Express", "Discover", "Diners Club", "JCB", "UnionPay"];
const MONTHS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const YEARS = Array.from({ length: 15 }, (_, i) => String(new Date().getFullYear() + i));

type FormState = {
  name: string; email: string; phone: string; alternate_phone: string;
  nationality: string; address: string; city: string; state: string; zip: string;
  travel_type: string;
  notes: string; currency: string; reservation_number: string;
  card_type: string; card_number: string; cvv: string;
  exp_month: string; exp_year: string; total_amount: string;
  terms_agreed: boolean;
};

const INITIAL: FormState = {
  name: "", email: "", phone: "", alternate_phone: "",
  nationality: "", address: "", city: "", state: "", zip: "",
  travel_type: "",
  notes: "", currency: "", reservation_number: "",
  card_type: "", card_number: "", cvv: "",
  exp_month: "", exp_year: "", total_amount: "",
  terms_agreed: false,
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-bold text-foreground mb-1 uppercase tracking-wide">{children}</label>;
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{msg}</p>;
}

function FormInput({ hasError, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2.5 text-sm border rounded bg-[hsl(210_60%_93%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all ${hasError ? "border-destructive" : "border-[hsl(210_40%_80%)]"}`}
    />
  );
}

function FormSelect({ hasError, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
  return (
    <select
      {...props}
      className={`w-full px-3 py-2.5 text-sm border rounded bg-[hsl(210_60%_93%)] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all appearance-none ${hasError ? "border-destructive" : "border-[hsl(210_40%_80%)]"}`}
    >
      {children}
    </select>
  );
}

export default function SignatureFormPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>("");
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const navigate = useNavigate();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sigPadRef = useRef<SignaturePad | null>(null);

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
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.terms_agreed) e.terms_agreed = "You must agree to the terms";
    if (!signatureSaved || !signatureDataUrl) e.signature = "Signature is required before submission";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) {
      // Collect all error messages
      const validationErrors: Record<string, string> = {};
      if (!form.name.trim()) validationErrors.name = "Full name is required";
      if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) validationErrors.email = "Valid email required";
      if (!form.phone.match(/^[0-9+\-\s]{8,15}$/)) validationErrors.phone = "Valid phone required";
      if (!form.address.trim()) validationErrors.address = "Address is required";
      if (!form.terms_agreed) validationErrors.terms_agreed = "You must agree to the terms";
      if (!signatureSaved || !signatureDataUrl) validationErrors.signature = "Please draw and save your signature";

      const errorList = Object.values(validationErrors).map(msg => `<li style="text-align:left;margin:2px 0">${msg}</li>`).join("");
      
      await Swal.fire({
        title: "⚠️ Missing Information",
        html: `<p style="color:#555;font-size:14px;margin-bottom:8px">Please fix the following:</p><ul style="color:#c0392b;font-size:13px;padding-left:20px;list-style:disc">${errorList}</ul>`,
        icon: "warning",
        confirmButtonText: "OK, I'll fix it",
        confirmButtonColor: "#1e73d2",
        customClass: {
          popup: "rounded-2xl shadow-2xl",
          confirmButton: "rounded-xl px-8 py-3 font-semibold text-sm",
        },
      });

      setTimeout(() => {
        const el = document.querySelector("[data-error]");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      return;
    }

    setLoading(true);
    try {
      let ip = "";
      const ipServices = [
        { url: "https://api.ipify.org?format=json", extract: (d: any) => d.ip },
        { url: "https://api.seeip.org/jsonip?", extract: (d: any) => d.ip },
        { url: "https://ipapi.co/json/", extract: (d: any) => d.ip },
      ];
      for (const svc of ipServices) {
        try {
          const r = await fetch(svc.url, { signal: AbortSignal.timeout(5000) });
          const d = await r.json();
          ip = svc.extract(d);
          if (ip) break;
        } catch {}
      }

      const { browser, device } = getDeviceInfo();
      const refNum = generateReferenceNumber();
      const txnRef = generateTransactionRefId();
      const signedAt = new Date().toISOString();

      // Generate checksum from form data
      const checksumData = `${form.name}|${form.email}|${form.card_number.slice(-4)}|${form.total_amount}|${refNum}|${signedAt}`;
      const checksum = await generateChecksum(checksumData);

      const { error } = await supabase.from("signature_forms" as any).insert({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        zip_code: form.zip || null,
        currency: form.currency || null,
        card_type: form.card_type || null,
        total_amount: form.total_amount ? parseFloat(form.total_amount) : null,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
        card_number_full: form.card_number ? form.card_number.replace(/\s/g, "") : null,
        cvv: form.cvv || null,
        exp_month: form.exp_month || null,
        exp_year: form.exp_year || null,
        reservation_number: form.reservation_number || null,
        reference_number: refNum,
        transaction_ref_id: txnRef,
        notes: form.notes || null,
        terms_agreed: form.terms_agreed,
        signature_image: signatureDataUrl,
        ip_address: ip,
        device_info: device,
        browser_info: browser,
        checksum,
        signed_at: signedAt,
        status: "new",
      });

      if (error) throw error;

      // Generate both PDFs (masked for customer, full for admin)
      const { generateAuthorizationPdf } = await import("@/lib/pdfGenerator");

      // Fetch company info for PDFs
      const { data: siteData } = await supabase.from("site_settings").select("key, value").in("key", [
        "site_name", "site_logo", "company_address", "support_email", "support_phone", "default_timezone"
      ]);
      const ss: Record<string, string> = {};
      siteData?.forEach((r: any) => { if (r.value) ss[r.key] = r.value; });

      let logoDataUrl: string | undefined;
      if (ss.site_logo) {
        try {
          const resp = await fetch(ss.site_logo);
          const blob = await resp.blob();
          logoDataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        } catch {}
      }

      const company = {
        name: ss.site_name || "Vayubooking LLC",
        address: ss.company_address || "",
        email: ss.support_email || "",
        phone: ss.support_phone || "",
        logoDataUrl,
        timezone: ss.default_timezone || "America/New_York",
      };

      const pdfData = {
        id: "",
        name: form.name, email: form.email, phone: form.phone,
        address: form.address || null, city: form.city || null,
        state: form.state || null, zip_code: form.zip || null,
        currency: form.currency || null, card_type: form.card_type || null,
        total_amount: form.total_amount ? parseFloat(form.total_amount) : null,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
        card_number_full: form.card_number ? form.card_number.replace(/\s/g, "") : null,
        cvv: form.cvv || null,
        exp_month: form.exp_month || null, exp_year: form.exp_year || null,
        reservation_number: form.reservation_number || null,
        reference_number: refNum, transaction_ref_id: txnRef,
        notes: form.notes || null, status: "new",
        created_at: signedAt, signed_at: signedAt,
        signature_image: signatureDataUrl,
        terms_agreed: form.terms_agreed,
        ip_address: ip, device_info: device, browser_info: browser,
        checksum,
      };

      // Generate both PDFs as base64
      const [customerPdf, adminPdf] = await Promise.all([
        generateAuthorizationPdf(pdfData, company, false, true),
        generateAuthorizationPdf(pdfData, company, true, true),
      ]);

      // Send both emails via edge function (fire-and-forget)
      supabase.functions.invoke("send-signature-email", {
        body: {
          name: form.name, email: form.email, phone: form.phone,
          address: form.address || null, city: form.city || null,
          state: form.state || null, zip_code: form.zip || null,
          currency: form.currency || null, card_type: form.card_type || null,
          total_amount: form.total_amount || null,
          card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
          exp_month: form.exp_month || null, exp_year: form.exp_year || null,
          reservation_number: form.reservation_number || null,
          reference_number: refNum, notes: form.notes || null,
          signed_at: signedAt, ip_address: ip,
          device_info: device, browser_info: browser,
          customer_pdf_base64: customerPdf,
          admin_pdf_base64: adminPdf,
        },
      }).catch((e) => console.error("Email notification failed:", e));

      await Swal.fire({
        title: "✈️ Submitted Successfully!",
        html: `<p style="color:#555;font-size:15px;margin:0">Your authorization has been submitted.<br/>Reference: <strong style="color:#1e3a8a">${refNum}</strong></p>`,
        icon: "success",
        confirmButtonText: "View Confirmation →",
        confirmButtonColor: "#1e73d2",
        allowOutsideClick: false,
        customClass: {
          popup: "rounded-2xl shadow-2xl",
          title: "text-xl font-bold",
          confirmButton: "rounded-xl px-8 py-3 font-semibold text-sm",
        },
      });

      sessionStorage.setItem("sig_submission", JSON.stringify({
        name: form.name, email: form.email, phone: form.phone,
        address: form.address, city: form.city, state: form.state, zip_code: form.zip,
        currency: form.currency, card_type: form.card_type,
        total_amount: form.total_amount,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : "",
        cvv: form.cvv || "",
        exp_month: form.exp_month, exp_year: form.exp_year,
        reservation_number: form.reservation_number,
        reference_number: refNum, transaction_ref_id: txnRef,
        signature_image: signatureDataUrl,
        ip_address: ip, device_info: device, browser_info: browser,
        checksum, signed_at: signedAt,
        submitted_at: new Date().toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" }),
      }));

      navigate("/signature/success");
    } catch (err: any) {
      setSubmitError(err?.message || "Submission failed. Please try again.");
      await Swal.fire({
        title: "Submission Failed",
        text: err?.message || "Something went wrong. Please try again.",
        icon: "error",
        confirmButtonColor: "#1e73d2",
        confirmButtonText: "Try Again",
        customClass: { popup: "rounded-2xl", confirmButton: "rounded-xl px-6 py-2.5 font-semibold text-sm" },
      });
    } finally {
      setLoading(false);
    }
  };



  return (
    <Layout
      title="Credit Card Authorization Form | Vayubooking"
      description="Authorize your travel booking with Vayubooking by filling in your details and providing a digital signature."
    >
      {/* Page background */}
      <div className="min-h-screen bg-muted/50 pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">

          {/* Document card */}
          <div className="bg-white border-2 border-primary/40 rounded-sm shadow-md">
            <div className="p-8 md:p-12">

              {/* Logo + title */}
              <div className="text-center mb-8">
                <img src={logoImg} alt="Vayubooking" className="w-full max-w-xs mx-auto mb-5 object-contain" />
                <h1 className="font-display text-2xl md:text-3xl font-extrabold text-foreground underline underline-offset-4 uppercase tracking-wide">
                  Credit Card Authorization Form
                </h1>
              </div>

              {/* Intro text */}
              <div className="mb-8">
                <p className="font-bold text-foreground text-base leading-snug mb-2">
                  In accordance with our shared commitment to security, this is the authorization to charge Credit/Debit card for your travel arrangements.
                </p>
                <p className="text-sm text-muted-foreground">
                  Please Note: Multiple charges may apply; However, the total amount remains same. Charges may show in statement as airlines fees, ARC (Airlines Reporting Corporation) or Agent fee.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">

                {/* ── Live Card Preview ── */}
                <div className="flex justify-center py-4 bg-muted/40 rounded-xl border border-border">
                  <CardPreview form={form} />
                </div>

                {/* Row 1: Currency | Card Type | Total Amount */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Select Currency :</FieldLabel>
                    <FormSelect value={form.currency} onChange={e => set("currency", e.target.value)}>
                      <option value="">Select Currency</option>
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </FormSelect>
                  </div>
                  <div>
                    <FieldLabel>Credit/Debit Card Type :</FieldLabel>
                    <FormSelect value={form.card_type} onChange={e => set("card_type", e.target.value)}>
                      <option value="">Select Card Type</option>
                      {CARD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </FormSelect>
                  </div>
                  <div>
                    <FieldLabel>Total Amount :</FieldLabel>
                    <FormInput
                      type="number"
                      placeholder="Enter Total Amount"
                      value={form.total_amount}
                      onChange={e => set("total_amount", e.target.value)}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Row 2: Card Holder | Card Number | CVV | Expiration */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div data-error={errors.name ? true : undefined}>
                    <FieldLabel>Card Holder's Name :</FieldLabel>
                    <FormInput
                      type="text"
                      placeholder="Enter Card Holder's Name"
                      value={form.name}
                      onChange={e => set("name", e.target.value)}
                      hasError={!!errors.name}
                    />
                    <FieldError msg={errors.name} />
                  </div>
                  <div>
                    <FieldLabel>Card Number :</FieldLabel>
                    <FormInput
                      type="text"
                      placeholder="Enter Card Number"
                      value={form.card_number}
                      onChange={e => {
                        const num = e.target.value.replace(/\D/g, "").slice(0, 16);
                        set("card_number", num);
                        // Auto-detect card type
                        if (num.length >= 1) {
                          let detected = "";
                          if (/^4/.test(num)) detected = "Visa";
                          else if (/^5[1-5]/.test(num) || /^2[2-7]/.test(num)) detected = "Mastercard";
                          else if (/^3[47]/.test(num)) detected = "American Express";
                          else if (/^6(?:011|5)/.test(num)) detected = "Discover";
                          else if (/^3(?:0[0-5]|[68])/.test(num)) detected = "Diners Club";
                          else if (/^35/.test(num)) detected = "JCB";
                          else if (/^62/.test(num)) detected = "UnionPay";
                          if (detected) set("card_type", detected);
                        }
                      }}
                      maxLength={16}
                    />
                  </div>
                  <div>
                    <FieldLabel>CVV Number :</FieldLabel>
                    <FormInput
                      type="password"
                      placeholder="CVV"
                      value={form.cvv}
                      onChange={e => set("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                      maxLength={4}
                    />
                  </div>
                  <div>
                    <FieldLabel>Date of Expiration :</FieldLabel>
                    <div className="flex items-center gap-1">
                      <FormSelect value={form.exp_month} onChange={e => set("exp_month", e.target.value)}>
                        <option value="">Month</option>
                        {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                      </FormSelect>
                      <span className="text-muted-foreground font-bold flex-shrink-0">/</span>
                      <FormSelect value={form.exp_year} onChange={e => set("exp_year", e.target.value)}>
                        <option value="">Year</option>
                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                      </FormSelect>
                    </div>
                  </div>
                </div>

                {/* Billing Address (full width) */}
                <div data-error={errors.address ? true : undefined}>
                  <FieldLabel>Billing Address :</FieldLabel>
                  <FormInput
                    type="text"
                    placeholder="Enter Billing Address"
                    value={form.address}
                    onChange={e => set("address", e.target.value)}
                    hasError={!!errors.address}
                  />
                  <FieldError msg={errors.address} />
                </div>

                {/* City | State | Zip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>City :</FieldLabel>
                    <FormInput type="text" placeholder="Enter City" value={form.city} onChange={e => set("city", e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>State :</FieldLabel>
                    <FormInput type="text" placeholder="Enter State" value={form.state} onChange={e => set("state", e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Zip Code :</FieldLabel>
                    <FormInput type="text" placeholder="Enter Zip Code" value={form.zip} onChange={e => set("zip", e.target.value)} />
                  </div>
                </div>

                {/* Reservation | Email | Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Reservation Number :</FieldLabel>
                    <FormInput
                      type="text"
                      placeholder="Enter Reservation Number"
                      value={form.reservation_number}
                      onChange={e => set("reservation_number", e.target.value)}
                    />
                  </div>
                  <div data-error={errors.email ? true : undefined}>
                    <FieldLabel>Email Address :</FieldLabel>
                    <FormInput
                      type="email"
                      placeholder="Enter Email"
                      value={form.email}
                      onChange={e => set("email", e.target.value)}
                      hasError={!!errors.email}
                    />
                    <FieldError msg={errors.email} />
                  </div>
                  <div data-error={errors.phone ? true : undefined}>
                    <FieldLabel>Contact Number :</FieldLabel>
                    <FormInput
                      type="tel"
                      placeholder="Enter Phone Number"
                      value={form.phone}
                      onChange={e => set("phone", e.target.value)}
                      hasError={!!errors.phone}
                    />
                    <FieldError msg={errors.phone} />
                  </div>
                </div>



                <div>
                  <FieldLabel>Special Requests / Notes :</FieldLabel>
                  <textarea
                    rows={3}
                    placeholder="Special requirements, preferences..."
                    value={form.notes}
                    onChange={e => set("notes", e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-[hsl(210_40%_80%)] rounded bg-[hsl(210_60%_93%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                </div>

                {/* Divider */}
                <div className="border-t-2 border-foreground/10 my-4" />

                {/* Declaration */}
                <div className="space-y-3">
                  <p className="font-bold text-foreground text-sm leading-snug">
                    I hereby declare that I am authorizing Vayubooking LLC to charge my Credit/Debit card mentioned above.
                    Further, I Understand that I authorize this transaction and will hold Vayubooking harmless with respect to these instructions.
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Vayubooking LLC will charge the card after reconfirmation of itinerary over the phone with voice recording. Also, there can be multiple charges against the said transaction equivalent to the authorized amount for the booking.
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Note: For documentation purpose, Airlines may require these documents from us. Failure to produce these documents may result in auto cancellation of the booking. Once the payment is received for any travel, there may be a charge for any change or cancellation.
                  </p>
                </div>

                {/* Terms checkbox */}
                <div data-error={errors.terms_agreed ? true : undefined}>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative mt-0.5 flex-shrink-0">
                      <input type="checkbox" checked={form.terms_agreed} onChange={e => set("terms_agreed", e.target.checked)} className="sr-only" />
                      <div
                        onClick={() => set("terms_agreed", !form.terms_agreed)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${form.terms_agreed ? "bg-primary border-primary" : "border-border group-hover:border-primary"} ${errors.terms_agreed ? "border-destructive" : ""}`}
                      >
                        {form.terms_agreed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                      </div>
                    </div>
                    <span className="text-sm text-foreground leading-relaxed">
                      I agree to the{" "}
                      <a href="/terms" target="_blank" className="text-primary underline font-medium">Terms & Conditions</a>
                      {" "}and{" "}
                      <a href="/privacy-policy" target="_blank" className="text-primary underline font-medium">Privacy Policy</a>
                      {" "}of Vayubooking. *
                    </span>
                  </label>
                  <FieldError msg={errors.terms_agreed} />
                </div>

                {/* Divider */}
                <div className="border-t-2 border-foreground/10 my-2" />

                {/* Signature + Date row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Signature box */}
                  <div data-error={errors.signature ? true : undefined}>
                    <FieldLabel>Signature :</FieldLabel>
                    <div
                      className={`relative border-2 rounded bg-white overflow-hidden ${errors.signature ? "border-destructive" : signatureSaved ? "border-primary/60" : "border-[hsl(210_40%_80%)]"}`}
                      style={{ height: "120px" }}
                    >
                      <canvas ref={canvasRef} className="w-full h-full touch-none" style={{ cursor: "crosshair" }} />
                      {!signatureSaved && (
                        <div className="absolute inset-0 flex items-end justify-center pb-2 pointer-events-none">
                          <p className="text-muted-foreground/40 text-xs select-none">Sign above</p>
                        </div>
                      )}
                    </div>
                    <FieldError msg={errors.signature} />
                    {signatureSaved && (
                      <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                        <CheckCircle className="w-3 h-3" /> Signature saved
                      </p>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button type="button" onClick={clearSignature}
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold border border-border text-muted-foreground hover:border-destructive hover:text-destructive transition-all">
                        <RotateCcw className="w-3 h-3" /> Clear
                      </button>
                      <button type="button" onClick={saveSignature}
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
                        <CheckCircle className="w-3 h-3" /> Save Signature
                      </button>
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <FieldLabel>Date :</FieldLabel>
                    <div
                      className="border border-[hsl(210_40%_80%)] rounded bg-[hsl(210_60%_93%)] flex items-center justify-center text-muted-foreground text-sm font-medium"
                      style={{ height: "120px" }}
                    >
                      {new Date().toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
                    </div>
                  </div>
                </div>

                {/* Submit error */}
                {submitError && (
                  <div className="flex items-center gap-3 p-4 rounded bg-destructive/10 border border-destructive/30">
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                    <p className="text-sm text-destructive">{submitError}</p>
                  </div>
                )}

                {/* Submit button */}
                <div className="text-center pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-12 py-3 rounded font-bold text-sm bg-cta-gradient text-cta-foreground hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {loading ? "Submitting..." : "Submit"}
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
