import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { CheckCircle, Download, Mail, Phone, CreditCard, MapPin, FileText, Shield } from "lucide-react";
import { generateAuthorizationPdf, type PdfFormData } from "@/lib/pdfGenerator";

interface Submission {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  currency: string;
  card_type: string;
  total_amount: string;
  card_number_last4: string;
  cvv: string;
  exp_month: string;
  exp_year: string;
  reservation_number: string;
  reference_number: string;
  transaction_ref_id: string;
  signature_image: string;
  ip_address: string;
  device_info: string;
  browser_info: string;
  checksum: string;
  signed_at: string;
  submitted_at: string;
}

export default function SignatureSuccess() {
  const navigate = useNavigate();
  const [data, setData] = useState<Submission | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("sig_submission");
    if (!raw) { navigate("/signature"); return; }
    setData(JSON.parse(raw));
  }, [navigate]);

  if (!data) {
    return (
      <Layout title="Loading..." description="">
        <div className="pt-32 pb-16 text-center text-muted-foreground">Loading...</div>
      </Layout>
    );
  }

  const handleDownloadPdf = async () => {
    const d = data;
    if (!d) return;

    const { supabase } = await import("@/integrations/supabase/client");
    const { data: settingsData } = await supabase.from("site_settings").select("key, value").in("key", [
      "site_name", "site_logo", "company_address", "support_email", "support_phone", "default_timezone"
    ]);
    const s: Record<string, string> = {};
    settingsData?.forEach(r => { if (r.value) s[r.key] = r.value; });

    let logoDataUrl: string | undefined;
    if (s.site_logo) {
      try {
        const resp = await fetch(s.site_logo);
        const blob = await resp.blob();
        logoDataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      } catch {}
    }

    const pdfData: PdfFormData = {
      id: d.reference_number,
      name: d.name,
      email: d.email,
      phone: d.phone,
      address: d.address || null,
      city: d.city || null,
      state: d.state || null,
      zip_code: d.zip_code || null,
      currency: d.currency || null,
      card_type: d.card_type || null,
      total_amount: d.total_amount ? parseFloat(d.total_amount) : null,
      card_number_last4: d.card_number_last4 || null,
      card_number_full: null,
      cvv: d.cvv || null,
      exp_month: d.exp_month || null,
      exp_year: d.exp_year || null,
      reservation_number: d.reservation_number || null,
      reference_number: d.reference_number || null,
      transaction_ref_id: d.transaction_ref_id || null,
      notes: null,
      status: "new",
      created_at: d.signed_at || new Date().toISOString(),
      signed_at: d.signed_at || null,
      signature_image: d.signature_image,
      terms_agreed: true,
      ip_address: d.ip_address || null,
      device_info: d.device_info || null,
      browser_info: d.browser_info || null,
      checksum: d.checksum || null,
    };

    await generateAuthorizationPdf(pdfData, {
      name: s.site_name || "Vayubooking LLC",
      address: s.company_address || "",
      email: s.support_email || "support@vayubooking.com",
      phone: s.support_phone || "",
      logoDataUrl,
      timezone: s.default_timezone || "America/New_York",
    });
  };

  return (
    <Layout
      title="Authorization Confirmed | Vayubooking"
      description="Your credit card authorization has been submitted successfully."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-10">
        <div className="container-site text-center">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
            Authorization Submitted Successfully! ✈️
          </h1>
          <p className="text-white/75 text-base">Reference: {data.reference_number || "—"}</p>
        </div>
      </section>

      {/* Main card */}
      <section className="section-pad bg-muted/40">
        <div className="container-site max-w-3xl">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">

            {/* Info banner */}
            <div className="bg-primary/10 border-l-4 border-primary px-6 py-5">
              <p className="text-foreground/90 text-sm leading-relaxed">
                Your credit card authorization form has been submitted and secured with a digital signature.
                A professional PDF with barcode verification is ready for download.
              </p>
            </div>

            {/* Body */}
            <div className="px-6 py-6 space-y-4">
              <p className="text-sm text-foreground/80 flex items-start gap-2">
                <Shield className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Your authorization is secured with SHA-256 checksum and barcode verification for tamper detection.</span>
              </p>
              <p className="text-sm text-foreground/80 flex items-start gap-2">
                <Mail className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Check your email for confirmation. Our team will process your authorization shortly.</span>
              </p>

              {/* Submission summary */}
              <div className="mt-6 rounded-xl bg-muted border border-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-primary/5 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Authorization Summary</span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[
                    { icon: CreditCard, label: "Card Holder", value: data.name },
                    { icon: Mail, label: "Email", value: data.email },
                    { icon: Phone, label: "Phone", value: data.phone },
                    { icon: CreditCard, label: "Card", value: data.card_type && data.card_number_last4 ? `${data.card_type} ****${data.card_number_last4}` : "" },
                    { icon: MapPin, label: "Amount", value: data.currency && data.total_amount ? `${data.currency} ${data.total_amount}` : "" },
                    { icon: FileText, label: "Reference", value: data.reference_number },
                    { icon: FileText, label: "Reservation", value: data.reservation_number },
                    { icon: Shield, label: "Checksum", value: data.checksum ? data.checksum.slice(0, 16) + "..." : "" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-2">
                      <Icon className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="text-muted-foreground text-xs">{label}</span>
                        <p className="font-medium text-foreground text-xs mt-0.5">{value || "—"}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Signature preview */}
                {data.signature_image && (
                  <div className="border-t border-border px-4 py-3">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Digital Signature</p>
                    <img src={data.signature_image} alt="Signature" className="h-14 object-contain rounded border border-border bg-white p-1" />
                  </div>
                )}
              </div>

              {/* Submitted at */}
              {data.submitted_at && (
                <p className="text-xs text-muted-foreground">
                  📅 Submitted on: <span className="font-medium text-foreground">{data.submitted_at}</span>
                </p>
              )}

              {/* Sign off */}
              <div className="pt-2">
                <p className="font-bold text-foreground">Thank you,</p>
                <p className="text-foreground/70 text-sm mb-5">Team Vayubooking</p>

                {/* Download PDF button */}
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 hover:shadow-lg transition-all duration-200 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Download Authorization PDF (3 Pages)
                </button>
              </div>
            </div>
          </div>

          {/* Back link */}
          <div className="text-center mt-8">
            <button
              onClick={() => { sessionStorage.removeItem("sig_submission"); navigate("/signature"); }}
              className="text-sm text-primary underline hover:text-primary/80"
            >
              ← Submit Another Authorization
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
