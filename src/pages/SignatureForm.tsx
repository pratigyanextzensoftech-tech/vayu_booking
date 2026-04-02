import { useState, useRef, useEffect, useCallback } from "react";
import SignaturePad from "signature_pad";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, CheckCircle, RotateCcw, Send, CreditCard, Wifi, PenLine, Type, Lock, Shield } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { generateReferenceNumber, generateTransactionRefId, generateChecksum, getDeviceInfo } from "@/lib/signatureUtils";
import { logAuditEvent, buildAuditDescription } from "@/lib/auditLogger";

/* ── Card brand configs ──────────────────────────────────── */
const CARD_BRAND_CONFIG: Record<string, {
  gradient: string; logo: string; chipColor: string; textColor: string;
}> = {
  "Visa": { gradient: "linear-gradient(135deg, #1a1f71 0%, #1565c0 50%, #0d47a1 100%)", logo: "VISA", chipColor: "#FFD700", textColor: "#fff" },
  "Mastercard": { gradient: "linear-gradient(135deg, #1b1b2f 0%, #e53935 50%, #b71c1c 100%)", logo: "MC", chipColor: "#FFD700", textColor: "#fff" },
  "American Express": { gradient: "linear-gradient(135deg, #006fcf 0%, #00a0dc 60%, #0078d4 100%)", logo: "AMEX", chipColor: "#C0C0C0", textColor: "#fff" },
  "Discover": { gradient: "linear-gradient(135deg, #ff6600 0%, #ff8c00 60%, #e65100 100%)", logo: "DISC", chipColor: "#FFD700", textColor: "#fff" },
  "Diners Club": { gradient: "linear-gradient(135deg, #263238 0%, #455a64 60%, #37474f 100%)", logo: "DC", chipColor: "#C0C0C0", textColor: "#fff" },
  "JCB": { gradient: "linear-gradient(135deg, #1a237e 0%, #43a047 50%, #e53935 100%)", logo: "JCB", chipColor: "#FFD700", textColor: "#fff" },
  "UnionPay": { gradient: "linear-gradient(135deg, #c62828 0%, #b71c1c 50%, #7f0000 100%)", logo: "UP", chipColor: "#FFD700", textColor: "#fff" },
};

const DEFAULT_CARD = {
  gradient: "linear-gradient(135deg, hsl(213,70%,28%) 0%, hsl(213,70%,44%) 60%, hsl(213,88%,52%) 100%)",
  logo: "CARD", chipColor: "#FFD700", textColor: "#fff",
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

  return (
    <div className="flex flex-col items-center gap-3 py-4 px-4 select-none w-full">
      <div
        className="relative cursor-pointer w-full mx-auto"
        style={{ maxWidth: "340px", aspectRatio: "1.636", perspective: "1200px" }}
        onClick={() => setFlipped(f => !f)}
        title="Click to flip"
      >
        <div style={{
          width: "100%", height: "100%", position: "relative",
          transformStyle: "preserve-3d",
          transition: "transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}>
          {/* FRONT */}
          <div style={{
            position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
            background: brand.gradient, borderRadius: "16px",
            boxShadow: "0 24px 60px -10px rgba(0,0,0,0.55), 0 4px 16px -4px rgba(0,0,0,0.3)",
            overflow: "hidden", color: brand.textColor,
          }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
            <div style={{ position: "absolute", bottom: "-60px", left: "-30px", width: "220px", height: "220px", borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
            <div style={{ padding: "24px 28px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Wifi size={18} style={{ opacity: 0.7, transform: "rotate(90deg)" }} />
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
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44, height: 34, borderRadius: 6,
                  background: `linear-gradient(135deg, ${brand.chipColor} 0%, #c8a200 100%)`,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.3)", position: "relative", overflow: "hidden",
                }}>
                  <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 0 }}>
                    {[0,1,2,3].map(i => <div key={i} style={{ border: "0.5px solid rgba(0,0,0,0.15)" }} />)}
                  </div>
                  <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "1px", background: "rgba(0,0,0,0.15)", transform: "translateY(-50%)" }} />
                </div>
              </div>
              <div style={{ fontSize: "18px", letterSpacing: "3px", fontFamily: "'Courier New', monospace", fontWeight: 700, textShadow: "0 2px 6px rgba(0,0,0,0.4)", wordBreak: "break-all" }}>
                {displayNumber}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <div style={{ fontSize: "9px", opacity: 0.65, letterSpacing: "1.5px", marginBottom: 2 }}>CARD HOLDER</div>
                  <div style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{holderName}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "9px", opacity: 0.65, letterSpacing: "1.5px", marginBottom: 2 }}>EXPIRES</div>
                  <div style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "2px" }}>{expiry}</div>
                </div>
              </div>
            </div>
          </div>
          {/* BACK */}
          <div style={{
            position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)", background: brand.gradient, borderRadius: "16px",
            boxShadow: "0 24px 60px -10px rgba(0,0,0,0.55), 0 4px 16px -4px rgba(0,0,0,0.3)",
            overflow: "hidden", color: brand.textColor,
          }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)", pointerEvents: "none" }} />
            <div style={{ paddingTop: "24px" }}>
              <div style={{ height: "44px", background: "linear-gradient(180deg, #1a1a1a 0%, #333 50%, #1a1a1a 100%)", marginBottom: "18px" }} />
              <div style={{ padding: "0 24px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
                  <div style={{ flex: 1, height: "40px", borderRadius: "4px", background: "repeating-linear-gradient(90deg, #fff 0px, #fff 4px, #e8e8e8 4px, #e8e8e8 8px)", display: "flex", alignItems: "center", padding: "0 12px", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)" }}>
                    <span style={{ fontFamily: "'Courier New', monospace", fontSize: "14px", color: "#333", fontStyle: "italic", letterSpacing: "2px" }}>
                      {holderName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,4)}
                    </span>
                  </div>
                  <div style={{ minWidth: "60px", height: "40px", borderRadius: "4px", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)" }}>
                    <span style={{ fontSize: "8px", color: "#666", letterSpacing: "1px" }}>CVV</span>
                    <span style={{ fontFamily: "'Courier New', monospace", fontSize: "15px", color: "#111", fontWeight: 700, letterSpacing: "3px" }}>{form.cvv || "•••"}</span>
                  </div>
                </div>
                <p style={{ fontSize: "9px", opacity: 0.65, lineHeight: 1.5, marginBottom: "14px" }}>
                  This card is property of the issuing bank. If found, please return to the nearest bank branch.
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div style={{ fontWeight: 900, fontSize: "16px", letterSpacing: "3px", fontStyle: form.card_type === "Visa" ? "italic" : "normal", opacity: 0.9 }}>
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
      <p className="text-xs text-muted-foreground flex items-center gap-1"><CreditCard size={12} /> Click card to flip &amp; see CVV</p>
    </div>
  );
}

const CURRENCIES = ["USD - US Dollar", "CAD - Canadian Dollar", "INR - Indian Rupee", "AED - UAE Dirham", "EUR - Euro", "GBP - British Pound", "SGD - Singapore Dollar"];
const CARD_TYPES = ["Visa", "Mastercard", "American Express", "Discover", "Diners Club", "JCB", "UnionPay"];
const MONTHS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const YEARS = Array.from({ length: 15 }, (_, i) => String(new Date().getFullYear() + i));

type FormState = {
  name: string; email: string; phone: string;
  address: string; address2: string; city: string; state: string; zip: string; country: string;
  notes: string; currency: string; reservation_number: string;
  card_type: string; card_number: string; cvv: string;
  exp_month: string; exp_year: string; total_amount: string;
  terms_agreed: boolean;
};

const INITIAL: FormState = {
  name: "", email: "", phone: "",
  address: "", address2: "", city: "", state: "", zip: "", country: "",
  notes: "", currency: "", reservation_number: "",
  card_type: "", card_number: "", cvv: "",
  exp_month: "", exp_year: "", total_amount: "",
  terms_agreed: false,
};

function SectionTitle({ icon: Icon, title, number }: { icon: React.ElementType; title: string; number: number }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">{number}</div>
      <Icon className="w-5 h-5 text-primary" />
      <h2 className="text-base font-bold text-foreground uppercase tracking-wide">{title}</h2>
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-bold text-foreground/80 mb-1 uppercase tracking-wide">
      {children}{required && <span className="text-destructive ml-0.5">*</span>}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{msg}</p>;
}

function FormInput({ hasError, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <input
      {...props}
      className={`w-full h-[48px] px-4 text-sm border rounded-xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all ${hasError ? "border-destructive ring-1 ring-destructive/30" : "border-border"}`}
    />
  );
}

function FormSelect({ hasError, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
  return (
    <select
      {...props}
      className={`w-full h-[48px] px-4 text-sm border rounded-xl bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all appearance-none ${hasError ? "border-destructive ring-1 ring-destructive/30" : "border-border"}`}
    >
      {children}
    </select>
  );
}

/* ── Typed Signature Fonts ── */
const SIGNATURE_FONTS = [
  { name: "Dancing Script", style: "cursive" },
  { name: "Great Vibes", style: "cursive" },
  { name: "Pacifico", style: "cursive" },
];

function TypedSignaturePreview({ text, font }: { text: string; font: string }) {
  if (!text.trim()) return (
    <div className="h-[120px] border-2 border-dashed border-border rounded-xl flex items-center justify-center">
      <p className="text-muted-foreground/50 text-sm">Type your name above to see preview</p>
    </div>
  );
  return (
    <div className="h-[120px] border-2 border-primary/30 rounded-xl bg-white flex items-center justify-center px-4">
      <p style={{ fontFamily: `'${font}', cursive`, fontSize: "32px", color: "#1e3a8a" }} className="text-center truncate max-w-full">
        {text}
      </p>
    </div>
  );
}

export default function SignatureFormPage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>("");
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [sigMode, setSigMode] = useState<"draw" | "type">("draw");
  const [typedName, setTypedName] = useState("");
  const [selectedFont, setSelectedFont] = useState(SIGNATURE_FONTS[0].name);
  const navigate = useNavigate();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sigPadRef = useRef<SignaturePad | null>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load signature fonts
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Great+Vibes&family=Pacifico&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Log document viewed audit event
    logAuditEvent("document_viewed", "Signer viewed the document");

    return () => { document.head.removeChild(link); };
  }, []);

  useEffect(() => {
    if (sigMode !== "draw" || !canvasRef.current) return;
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
  }, [sigMode]);

  const set = (k: keyof FormState, v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    // Clear card-related errors when user edits card fields
    if (["card_number", "cvv", "exp_month", "exp_year", "name"].includes(k)) {
      setErrors((prev) => { const n = { ...prev }; delete n[k]; return n; });
      setSubmitError("");
    }
  };

  const clearSignature = () => {
    if (sigMode === "draw") {
      sigPadRef.current?.clear();
    } else {
      setTypedName("");
    }
    setSignatureDataUrl("");
    setSignatureSaved(false);
  };

  const saveDrawnSignature = () => {
    if (!sigPadRef.current || sigPadRef.current.isEmpty()) {
      setErrors((e) => ({ ...e, signature: "Please draw your signature first" }));
      return;
    }
    const dataUrl = sigPadRef.current.toDataURL("image/png");
    setSignatureDataUrl(dataUrl);
    setSignatureSaved(true);
    setErrors((e) => { const ne = { ...e }; delete ne.signature; return ne; });
  };

  const saveTypedSignature = useCallback(() => {
    if (!typedName.trim()) {
      setErrors((e) => ({ ...e, signature: "Please type your full legal name" }));
      return;
    }
    // Render typed text to canvas for image
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 200;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "rgba(255,255,255,0)";
      ctx.fillRect(0, 0, 600, 200);
      ctx.fillStyle = "#1e3a8a";
      ctx.font = `bold 48px '${selectedFont}', cursive`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(typedName, 300, 100);
    }
    const dataUrl = canvas.toDataURL("image/png");
    setSignatureDataUrl(dataUrl);
    setSignatureSaved(true);
    setErrors((e) => { const ne = { ...e }; delete ne.signature; return ne; });
  }, [typedName, selectedFont]);

  // Luhn algorithm for card number validation
  const luhnCheck = (num: string): boolean => {
    const digits = num.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) return false;
    let sum = 0;
    let alternate = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = parseInt(digits[i], 10);
      if (alternate) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
      alternate = !alternate;
    }
    return sum % 10 === 0;
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Cardholder name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Valid email address is required";
    if (!form.phone.match(/^[0-9+\-\s]{8,15}$/)) e.phone = "Valid phone number is required";

    // Card number - Luhn check
    const cleanCard = form.card_number.replace(/\D/g, "");
    if (!cleanCard || cleanCard.length < 13) {
      e.card_number = "Card number is required";
    } else if (!luhnCheck(cleanCard)) {
      e.card_number = "Invalid card number. Please check and try again.";
    }

    // CVV - 4 digits for Amex, 3 for others
    const expectedCvvLen = form.card_type === "American Express" ? 4 : 3;
    if (!form.cvv) {
      e.cvv = "CVV is required";
    } else if (!new RegExp(`^\\d{${expectedCvvLen}}$`).test(form.cvv)) {
      e.cvv = `CVV must be ${expectedCvvLen} digits for ${form.card_type || "this card"}`;
    }

    // Expiry - must not be in the past
    if (!form.exp_month || !form.exp_year) {
      e.exp_month = "Expiry date is required";
    } else {
      const now = new Date();
      const expDate = new Date(parseInt(form.exp_year), parseInt(form.exp_month), 0);
      if (expDate < now) {
        e.exp_month = "Card has expired. Please use a valid card.";
      }
    }

    if (!form.address.trim()) e.address = "Billing address is required";
    if (!form.terms_agreed) e.terms_agreed = "You must agree before submitting.";
    if (!signatureSaved || !signatureDataUrl) e.signature = "Signature is required before submission";
    return e;
  };

  const isFormValid = form.name.trim() && form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/) &&
    form.phone.match(/^[0-9+\-\s]{8,15}$/) && form.card_number.replace(/\D/g, "").length >= 13 &&
    form.cvv.length >= 3 && form.exp_month && form.exp_year &&
    form.address.trim() && form.terms_agreed && signatureSaved && signatureDataUrl;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const errorList = Object.values(validationErrors).map(msg => `<li style="text-align:left;margin:2px 0">${msg}</li>`).join("");
      await Swal.fire({
        title: "⚠️ Missing Information",
        html: `<p style="color:#555;font-size:14px;margin-bottom:8px">Please fix the following:</p><ul style="color:#c0392b;font-size:13px;padding-left:20px;list-style:disc">${errorList}</ul>`,
        icon: "warning",
        confirmButtonText: "OK, I'll fix it",
        confirmButtonColor: "#1e73d2",
        customClass: { popup: "rounded-2xl shadow-2xl", confirmButton: "rounded-xl px-8 py-3 font-semibold text-sm" },
      });
      formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      const checksumData = `${form.name}|${form.email}|${form.card_number.slice(-4)}|${form.total_amount}|${refNum}|${signedAt}`;
      const checksum = await generateChecksum(checksumData);

      const { data: insertedData, error } = await supabase.from("signature_forms" as any).insert({
        name: form.name, email: form.email, phone: form.phone,
        address: form.address || null, city: form.city || null,
        state: form.state || null, zip_code: form.zip || null,
        currency: form.currency || null, card_type: form.card_type || null,
        total_amount: form.total_amount ? parseFloat(form.total_amount) : null,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
        card_number_full: form.card_number ? form.card_number.replace(/\s/g, "") : null,
        cvv: form.cvv || null, exp_month: form.exp_month || null, exp_year: form.exp_year || null,
        reservation_number: form.reservation_number || null,
        reference_number: refNum, transaction_ref_id: txnRef,
        notes: form.notes || null, terms_agreed: form.terms_agreed,
        signature_image: signatureDataUrl, ip_address: ip,
        device_info: device, browser_info: browser, checksum, signed_at: signedAt, status: "new",
      }).select("id").single();

      if (error) {
        console.error("Signature form insert error:", error.message, error.details, error.hint, error.code);
        throw error;
      }

      // Send to external CRM (fire-and-forget)
      fetch("https://crm.vayubooking.com/api/save_signature.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, email: form.email, phone: form.phone,
          address: form.address || null, city: form.city || null,
          state: form.state || null, zip_code: form.zip || null,
          currency: form.currency || null, card_type: form.card_type || null,
          total_amount: form.total_amount || null,
          card_number_full: form.card_number || null,
          card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
          cvv: form.cvv || null, exp_month: form.exp_month || null, exp_year: form.exp_year || null,
          reservation_number: form.reservation_number || null,
          reference_number: refNum, transaction_ref_id: txnRef,
          notes: form.notes || null, terms_agreed: form.terms_agreed,
          signature_image: signatureDataUrl, ip_address: ip,
          device_info: device, browser_info: browser, signed_at: signedAt,
        }),
      })
        .then((res) => console.log("CRM signature response:", res.status))
        .catch((err) => console.error("CRM signature error:", err));

      const formId = (insertedData as any)?.id;

      // Log audit events: signed + authenticated
      const signedDesc = buildAuditDescription("signed the document", form.name, form.email, browser, device, ip);
      const authDesc = buildAuditDescription("authenticated via email", form.name, form.email, browser, device, ip);
      
      await Promise.all([
        logAuditEvent("document_signed", signedDesc, { formId, referenceNumber: refNum, ip }),
        logAuditEvent("email_authenticated", authDesc, { formId, referenceNumber: refNum, ip }),
      ]);

      const { generateAuthorizationPdf } = await import("@/lib/pdfGenerator");
      const { data: siteData } = await supabase.from("site_settings").select("key, value").in("key", [
        "site_name", "site_logo", "company_address", "support_email", "support_phone", "default_timezone"
      ]);
      const ss: Record<string, string> = {};
      siteData?.forEach((r: any) => { if (r.value) ss[r.key] = r.value; });
      let logoDataUrl: string | undefined;
      if (ss.site_logo) {
        try { const resp = await fetch(ss.site_logo); const blob = await resp.blob(); logoDataUrl = await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onloadend = () => resolve(reader.result as string); reader.readAsDataURL(blob); }); } catch {}
      }
      const company = { name: ss.site_name || "Vayubooking LLC", address: ss.company_address || "", email: ss.support_email || "", phone: ss.support_phone || "", logoDataUrl, timezone: ss.default_timezone || "America/New_York" };

      const pdfData = {
        id: "", name: form.name, email: form.email, phone: form.phone,
        address: form.address || null, city: form.city || null, state: form.state || null, zip_code: form.zip || null,
        currency: form.currency || null, card_type: form.card_type || null,
        total_amount: form.total_amount ? parseFloat(form.total_amount) : null,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
        card_number_full: form.card_number ? form.card_number.replace(/\s/g, "") : null,
        cvv: form.cvv || null, exp_month: form.exp_month || null, exp_year: form.exp_year || null,
        reservation_number: form.reservation_number || null, reference_number: refNum, transaction_ref_id: txnRef,
        notes: form.notes || null, status: "new", created_at: signedAt, signed_at: signedAt,
        signature_image: signatureDataUrl, terms_agreed: form.terms_agreed,
        ip_address: ip, device_info: device, browser_info: browser, checksum,
      };

      const [customerPdf, adminPdf] = await Promise.all([
        generateAuthorizationPdf(pdfData, company, false, true),
        generateAuthorizationPdf(pdfData, company, true, true),
      ]);

      supabase.functions.invoke("send-signature-email", {
        body: {
          name: form.name, email: form.email, phone: form.phone,
          address: form.address || null, city: form.city || null, state: form.state || null, zip_code: form.zip || null,
          currency: form.currency || null, card_type: form.card_type || null, total_amount: form.total_amount || null,
          card_number_last4: form.card_number ? form.card_number.slice(-4) : null,
          exp_month: form.exp_month || null, exp_year: form.exp_year || null,
          reservation_number: form.reservation_number || null, reference_number: refNum, notes: form.notes || null,
          signed_at: signedAt, ip_address: ip, device_info: device, browser_info: browser,
          customer_pdf_base64: customerPdf, admin_pdf_base64: adminPdf,
        },
      }).catch((e) => console.error("Email notification failed:", e));

      await Swal.fire({
        title: "✈️ Submitted Successfully!",
        html: `<p style="color:#555;font-size:15px;margin:0">Your authorization has been submitted.<br/>Reference: <strong style="color:#1e3a8a">${refNum}</strong></p>`,
        icon: "success", confirmButtonText: "View Confirmation →", confirmButtonColor: "#1e73d2",
        allowOutsideClick: false,
        customClass: { popup: "rounded-2xl shadow-2xl", title: "text-xl font-bold", confirmButton: "rounded-xl px-8 py-3 font-semibold text-sm" },
      });

      sessionStorage.setItem("sig_submission", JSON.stringify({
        name: form.name, email: form.email, phone: form.phone,
        address: form.address, city: form.city, state: form.state, zip_code: form.zip,
        currency: form.currency, card_type: form.card_type, total_amount: form.total_amount,
        card_number_last4: form.card_number ? form.card_number.slice(-4) : "",
        cvv: form.cvv || "", exp_month: form.exp_month, exp_year: form.exp_year,
        reservation_number: form.reservation_number, reference_number: refNum, transaction_ref_id: txnRef,
        signature_image: signatureDataUrl, ip_address: ip, device_info: device, browser_info: browser,
        checksum, signed_at: signedAt,
        submitted_at: new Date().toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" }),
      }));

      navigate("/signature/success");
    } catch (err: any) {
      // Map technical errors to user-friendly messages
      const msg = err?.message?.toLowerCase() || "";
      let userMessage = "Transaction failed. Please try again or use another card.";
      if (msg.includes("declined")) userMessage = "Your card was declined. Please try another card.";
      else if (msg.includes("insufficient")) userMessage = "Insufficient funds. Please use another card.";
      else if (msg.includes("cvv") || msg.includes("cvc")) userMessage = "Incorrect CVV. Please check and try again.";
      else if (msg.includes("expir")) userMessage = "Your card has expired. Please use a valid card.";
      else if (msg.includes("network") || msg.includes("fetch")) userMessage = "Network error. Please check your connection and try again.";
      
      setSubmitError(userMessage);
      formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      await Swal.fire({
        title: "Submission Failed", text: userMessage,
        icon: "error", confirmButtonColor: "#1e73d2", confirmButtonText: "Try Again",
        customClass: { popup: "rounded-2xl", confirmButton: "rounded-xl px-6 py-2.5 font-semibold text-sm" },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Credit Card Authorization Form | Vayubooking" description="Authorize your travel booking with Vayubooking.">
      <div className="min-h-screen bg-muted/30 pt-24 pb-16 px-4" ref={formTopRef}>
        <div className="max-w-3xl mx-auto">

          {/* Security badge */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">256-bit SSL Encrypted &amp; Secure</span>
            <Lock className="w-4 h-4 text-primary" />
          </div>

          {/* Document card */}
          <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">

            {/* Header */}
            <div className="p-6 md:p-10 pb-0 md:pb-0">
              <div className="text-center mb-8">
                <img src={logoImg} alt="Vayubooking" className="w-full max-w-xs mx-auto mb-5 object-contain" />
                <h1 className="font-display text-xl md:text-2xl font-extrabold text-foreground underline underline-offset-4 uppercase tracking-wide">
                  Credit Card Authorization Form
                </h1>
              </div>
              <div className="mb-6">
                <p className="font-bold text-foreground text-sm leading-snug mb-2">
                  In accordance with our shared commitment to security, this is the authorization to charge Credit/Debit card for your travel arrangements.
                </p>
                <p className="text-xs text-muted-foreground">
                  Please Note: Multiple charges may apply; However, the total amount remains same. Charges may show in statement as airlines fees, ARC (Airlines Reporting Corporation) or Agent fee.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 md:p-10 pt-0 md:pt-0 space-y-8">

              {/* Inline error alert */}
              {submitError && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/30 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                  <p className="text-sm font-medium text-destructive">{submitError}</p>
                </div>
              )}

              {/* ═══ SECTION 1: Reservation Info ═══ */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 md:p-6">
                <SectionTitle icon={CreditCard} title="Reservation Information" number={1} />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Reservation Number</FieldLabel>
                    <FormInput type="text" placeholder="e.g. RES-12345" value={form.reservation_number} onChange={e => set("reservation_number", e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Total Amount</FieldLabel>
                    <FormInput type="number" placeholder="0.00" value={form.total_amount} onChange={e => set("total_amount", e.target.value)} min="0" step="0.01" />
                  </div>
                  <div>
                    <FieldLabel>Currency</FieldLabel>
                    <FormSelect value={form.currency} onChange={e => set("currency", e.target.value)}>
                      <option value="">Select Currency</option>
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </FormSelect>
                  </div>
                </div>
              </div>

              {/* ═══ SECTION 2: Card Details ═══ */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 md:p-6">
                <SectionTitle icon={CreditCard} title="Card Details" number={2} />

                {/* Card Preview */}
                <div className="flex justify-center py-6 px-4 mb-5 bg-card rounded-xl border border-border overflow-hidden">
                  <CardPreview form={form} />
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div data-error={errors.name ? true : undefined}>
                      <FieldLabel required>Cardholder Name</FieldLabel>
                      <FormInput type="text" placeholder="Full name as on card" value={form.name} onChange={e => set("name", e.target.value)} hasError={!!errors.name} />
                      <FieldError msg={errors.name} />
                    </div>
                    <div>
                      <FieldLabel>Card Type</FieldLabel>
                      <FormSelect value={form.card_type} onChange={e => set("card_type", e.target.value)}>
                        <option value="">Auto-detect or select</option>
                        {CARD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </FormSelect>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1" data-error={errors.card_number ? true : undefined}>
                      <FieldLabel required>Card Number</FieldLabel>
                      <FormInput type="text" placeholder="•••• •••• •••• ••••" value={form.card_number}
                        onChange={e => {
                          const num = e.target.value.replace(/\D/g, "").slice(0, 19);
                          set("card_number", num);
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
                        maxLength={19} hasError={!!errors.card_number}
                      />
                      <FieldError msg={errors.card_number} />
                    </div>
                    <div data-error={errors.exp_month ? true : undefined}>
                      <FieldLabel required>Expiry Date</FieldLabel>
                      <div className="flex items-center gap-1">
                        <FormSelect value={form.exp_month} onChange={e => set("exp_month", e.target.value)} hasError={!!errors.exp_month}>
                          <option value="">MM</option>
                          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                        </FormSelect>
                        <span className="text-muted-foreground font-bold flex-shrink-0">/</span>
                        <FormSelect value={form.exp_year} onChange={e => set("exp_year", e.target.value)} hasError={!!errors.exp_year}>
                          <option value="">YYYY</option>
                          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                        </FormSelect>
                      </div>
                      <FieldError msg={errors.exp_month || errors.exp_year} />
                    </div>
                    <div data-error={errors.cvv ? true : undefined}>
                      <FieldLabel required>CVV</FieldLabel>
                      <FormInput type="password" placeholder="•••" value={form.cvv} onChange={e => set("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))} maxLength={4} hasError={!!errors.cvv} />
                      <FieldError msg={errors.cvv} />
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ SECTION 3: Billing Address ═══ */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 md:p-6">
                <SectionTitle icon={CreditCard} title="Billing Address" number={3} />
                <div className="space-y-4">
                  <div data-error={errors.address ? true : undefined}>
                    <FieldLabel required>Address Line 1</FieldLabel>
                    <FormInput type="text" placeholder="Street address" value={form.address} onChange={e => set("address", e.target.value)} hasError={!!errors.address} />
                    <FieldError msg={errors.address} />
                  </div>
                  <div>
                    <FieldLabel>Address Line 2</FieldLabel>
                    <FormInput type="text" placeholder="Apt, suite, unit (optional)" value={form.address2} onChange={e => set("address2", e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <FieldLabel>City</FieldLabel>
                      <FormInput type="text" placeholder="City" value={form.city} onChange={e => set("city", e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>State</FieldLabel>
                      <FormInput type="text" placeholder="State" value={form.state} onChange={e => set("state", e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>ZIP / Postal</FieldLabel>
                      <FormInput type="text" placeholder="ZIP" value={form.zip} onChange={e => set("zip", e.target.value)} />
                    </div>
                    <div>
                      <FieldLabel>Country</FieldLabel>
                      <FormInput type="text" placeholder="Country" value={form.country} onChange={e => set("country", e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ SECTION 4: Contact Information ═══ */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 md:p-6">
                <SectionTitle icon={CreditCard} title="Contact Information" number={4} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div data-error={errors.phone ? true : undefined}>
                    <FieldLabel required>Phone Number</FieldLabel>
                    <FormInput type="tel" placeholder="+1 234 567 8901" value={form.phone} onChange={e => set("phone", e.target.value)} hasError={!!errors.phone} />
                    <FieldError msg={errors.phone} />
                  </div>
                  <div data-error={errors.email ? true : undefined}>
                    <FieldLabel required>Email Address</FieldLabel>
                    <FormInput type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} hasError={!!errors.email} />
                    <FieldError msg={errors.email} />
                  </div>
                </div>
                <div className="mt-4">
                  <FieldLabel>Special Requests / Notes</FieldLabel>
                  <textarea
                    rows={3} placeholder="Any special requirements..."
                    value={form.notes} onChange={e => set("notes", e.target.value)}
                    className="w-full px-4 py-3 text-sm border border-border rounded-xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                </div>
              </div>

              {/* ═══ SECTION 5: Signature ═══ */}
              <div className="bg-muted/40 border border-border rounded-xl p-5 md:p-6">
                <SectionTitle icon={PenLine} title="Digital Signature" number={5} />

                {/* Tabs */}
                <div className="flex border border-border rounded-xl overflow-hidden mb-5">
                  <button type="button"
                    onClick={() => { setSigMode("draw"); clearSignature(); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold transition-all ${sigMode === "draw" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted"}`}
                  >
                    <PenLine className="w-4 h-4" /> Draw Signature
                  </button>
                  <button type="button"
                    onClick={() => { setSigMode("type"); clearSignature(); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold transition-all ${sigMode === "type" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted"}`}
                  >
                    <Type className="w-4 h-4" /> Type Signature
                  </button>
                </div>

                <div data-error={errors.signature ? true : undefined}>
                  {sigMode === "draw" ? (
                    <>
                      <div className={`relative border-2 rounded-xl bg-white overflow-hidden ${errors.signature ? "border-destructive" : signatureSaved ? "border-primary/60" : "border-border"}`} style={{ height: "140px" }}>
                        <canvas ref={canvasRef} className="w-full h-full touch-none" style={{ cursor: "crosshair" }} />
                        {!signatureSaved && (
                          <div className="absolute inset-0 flex items-end justify-center pb-3 pointer-events-none">
                            <p className="text-muted-foreground/40 text-xs select-none">Draw your signature above</p>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button type="button" onClick={clearSignature}
                          className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold border border-border text-muted-foreground hover:border-destructive hover:text-destructive transition-all">
                          <RotateCcw className="w-3 h-3" /> Clear
                        </button>
                        <button type="button" onClick={saveDrawnSignature}
                          className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
                          <CheckCircle className="w-3 h-3" /> Save Signature
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-3">
                        <div>
                          <FieldLabel required>Type your full legal name</FieldLabel>
                          <FormInput type="text" placeholder="Your full legal name" value={typedName}
                            onChange={e => { setTypedName(e.target.value); setSignatureSaved(false); setSignatureDataUrl(""); }}
                            hasError={!!errors.signature}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">Font:</span>
                          {SIGNATURE_FONTS.map(f => (
                            <button key={f.name} type="button"
                              onClick={() => { setSelectedFont(f.name); setSignatureSaved(false); setSignatureDataUrl(""); }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${selectedFont === f.name ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                              style={{ fontFamily: `'${f.name}', cursive` }}
                            >
                              Abc
                            </button>
                          ))}
                        </div>
                        <TypedSignaturePreview text={typedName} font={selectedFont} />
                        <div className="flex gap-2">
                          <button type="button" onClick={clearSignature}
                            className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold border border-border text-muted-foreground hover:border-destructive hover:text-destructive transition-all">
                            <RotateCcw className="w-3 h-3" /> Clear
                          </button>
                          <button type="button" onClick={saveTypedSignature}
                            className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
                            <CheckCircle className="w-3 h-3" /> Save Signature
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <FieldError msg={errors.signature} />
                  {signatureSaved && (
                    <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> Signature saved successfully
                    </p>
                  )}
                </div>

                {/* Date display */}
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-bold text-foreground/70 text-xs uppercase">Date:</span>
                  <span>{new Date().toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}</span>
                </div>
              </div>

              {/* Declaration */}
              <div className="space-y-3">
                <p className="font-bold text-foreground text-sm leading-snug">
                  I hereby declare that I am authorizing Vayubooking LLC to charge my Credit/Debit card mentioned above.
                  Further, I Understand that I authorize this transaction and will hold Vayubooking harmless with respect to these instructions.
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Vayubooking LLC will charge the card after reconfirmation of itinerary over the phone with voice recording. Also, there can be multiple charges against the said transaction equivalent to the authorized amount for the booking.
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Note: For documentation purpose, Airlines may require these documents from us. Failure to produce these documents may result in auto cancellation of the booking. Once the payment is received for any travel, there may be a charge for any change or cancellation.
                </p>
              </div>

              {/* Terms checkbox */}
              <div data-error={errors.terms_agreed ? true : undefined} className="bg-card">
                <label
                  htmlFor="terms-checkbox"
                  className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-xl border border-border hover:border-primary/40 transition-all"
                >
                  <input
                    id="terms-checkbox"
                    type="checkbox"
                    checked={form.terms_agreed}
                    onChange={e => { set("terms_agreed", e.target.checked); if (e.target.checked) setErrors(prev => { const n = {...prev}; delete n.terms_agreed; return n; }); }}
                    className="mt-0.5 w-5 h-5 rounded border-2 border-border text-primary focus:ring-primary/40 cursor-pointer accent-[hsl(var(--primary))] flex-shrink-0"
                  />
                  <span className="text-sm text-foreground leading-relaxed">
                    I agree to the{" "}
                    <a href="/terms-conditions" target="_blank" className="text-primary underline font-medium" onClick={e => e.stopPropagation()}>Terms & Conditions</a>
                    {" "}and{" "}
                    <a href="/privacy-policy" target="_blank" className="text-primary underline font-medium" onClick={e => e.stopPropagation()}>Privacy Policy</a>
                    {" "}of Vayubooking. <span className="text-destructive">*</span>
                  </span>
                </label>
                <FieldError msg={errors.terms_agreed} />
              </div>

              {/* Submit button */}
              <div className="text-center pt-2">
                <button
                  type="submit"
                  disabled={loading || !isFormValid}
                  className="w-full sm:w-auto px-16 py-4 rounded-xl font-bold text-sm bg-cta-gradient text-cta-foreground hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Authorization
                    </>
                  )}
                </button>
                {!isFormValid && (
                  <p className="text-xs text-muted-foreground mt-2">Complete all required fields, signature, and agree to terms to submit</p>
                )}
              </div>

            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
