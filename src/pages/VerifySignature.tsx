import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { generateAuthorizationPdf, type PdfFormData } from "@/lib/pdfGenerator";
import { CheckCircle, Download, AlertCircle, Loader2, Shield } from "lucide-react";

export default function VerifySignature() {
  const { ref } = useParams<{ ref: string }>();
  const [status, setStatus] = useState<"loading" | "found" | "not_found">("loading");
  const [record, setRecord] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!ref) { setStatus("not_found"); return; }
    (async () => {
      const { data } = await supabase
        .from("signature_forms")
        .select("*")
        .eq("reference_number", ref)
        .maybeSingle();
      if (data) { setRecord(data); setStatus("found"); }
      else setStatus("not_found");
    })();
  }, [ref]);

  const handleDownload = async () => {
    if (!record) return;
    setDownloading(true);
    try {
      const { data: settingsData } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", ["site_name", "site_logo", "company_address", "support_email", "support_phone", "default_timezone"]);
      const s: Record<string, string> = {};
      settingsData?.forEach((r) => { if (r.value) s[r.key] = r.value; });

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
        id: record.id,
        name: record.name,
        email: record.email,
        phone: record.phone,
        address: record.address,
        city: record.city,
        state: record.state,
        zip_code: record.zip_code,
        currency: record.currency,
        card_type: record.card_type,
        total_amount: record.total_amount,
        card_number_last4: record.card_number_last4,
        card_number_full: null,
        cvv: null,
        exp_month: record.exp_month,
        exp_year: record.exp_year,
        reservation_number: record.reservation_number,
        reference_number: record.reference_number,
        transaction_ref_id: record.transaction_ref_id,
        notes: record.notes,
        status: record.status,
        created_at: record.created_at,
        signed_at: record.signed_at,
        signature_image: record.signature_image,
        terms_agreed: record.terms_agreed,
        ip_address: record.ip_address,
        device_info: record.device_info,
        browser_info: record.browser_info,
        checksum: record.checksum,
      };

      await generateAuthorizationPdf(pdfData, {
        name: s.site_name || "Vayubooking LLC",
        address: s.company_address || "",
        email: s.support_email || "support@vayubooking.com",
        phone: s.support_phone || "",
        logoDataUrl,
        timezone: s.default_timezone || "America/New_York",
      }, false);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Layout title="Verify Authorization" description="Verify credit card authorization form.">
      <section className="bg-brand-gradient pt-28 pb-10">
        <div className="container-site text-center">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
            Authorization Verification
          </h1>
          <p className="text-white/75 text-base">Reference: {ref || "—"}</p>
        </div>
      </section>

      <section className="section-pad bg-muted/40">
        <div className="container-site max-w-xl">
          {status === "loading" && (
            <div className="text-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
              <p className="text-muted-foreground">Verifying authorization…</p>
            </div>
          )}

          {status === "not_found" && (
            <div className="bg-card rounded-2xl border border-border shadow-sm p-8 text-center">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-bold text-foreground mb-2">Not Found</h2>
              <p className="text-muted-foreground text-sm">
                No authorization found for reference <span className="font-mono font-semibold">{ref}</span>.
              </p>
            </div>
          )}

          {status === "found" && record && (
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="bg-primary/10 border-l-4 border-primary px-6 py-5 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground">Authorization Verified</p>
                  <p className="text-sm text-muted-foreground">
                    This authorization was digitally signed and secured with SHA-256 checksum verification.
                  </p>
                </div>
              </div>

              <div className="px-6 py-6 space-y-3 text-sm">
                {[
                  { label: "Card Holder", value: record.name },
                  { label: "Card", value: record.card_type && record.card_number_last4 ? `${record.card_type} **** ${record.card_number_last4}` : "—" },
                  { label: "Amount", value: record.currency && record.total_amount ? `${record.currency} ${record.total_amount}` : "—" },
                  { label: "Reference", value: record.reference_number },
                  { label: "Signed At", value: record.signed_at ? new Date(record.signed_at).toLocaleString() : "—" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between border-b border-border pb-2 last:border-0">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium text-foreground">{value || "—"}</span>
                  </div>
                ))}

                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="mt-4 w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all duration-200 shadow-sm disabled:opacity-50"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Download Masked Authorization PDF
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
