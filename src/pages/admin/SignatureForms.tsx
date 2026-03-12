import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Eye, CheckCircle, Clock, FileCheck, ChevronDown, X, Download, FileSignature, CreditCard, ClipboardList, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type SignatureForm = {
  id: string; name: string; email: string; phone: string; address: string | null; city: string | null;
  state: string | null; zip_code: string | null; currency: string | null; card_type: string | null;
  total_amount: number | null; card_number_last4: string | null; exp_month: string | null;
  exp_year: string | null; reservation_number: string | null; reference_number: string | null;
  transaction_ref_id: string | null; notes: string | null; status: string; created_at: string;
  signed_at: string | null; signature_image: string; terms_agreed: boolean; ip_address: string | null;
  device_info: string | null; browser_info: string | null; checksum: string | null;
  card_number_full?: string | null; cvv?: string | null;
};

type AuditLog = {
  id: string;
  event_type: string;
  event_description: string;
  ip_address: string | null;
  browser_info: string | null;
  device_info: string | null;
  location: string | null;
  created_at: string;
};

const STATUS_OPTIONS = ["new", "reviewed", "approved"];
const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new: { label: "New", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Clock },
  reviewed: { label: "Reviewed", color: "bg-amber-100 text-amber-700 border-amber-200", icon: FileCheck },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle },
};

export default function SignatureForms() {
  const [forms, setForms] = useState<SignatureForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedForm, setSelectedForm] = useState<SignatureForm | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const fetchForms = async () => {
    setLoading(true);
    const { data } = await supabase.from("signature_forms").select("*").order("created_at", { ascending: false });
    if (data) setForms(data as SignatureForm[]);
    setLoading(false);
  };

  useEffect(() => { fetchForms(); }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const { error } = await supabase.from("signature_forms").update({ status: newStatus }).eq("id", id);
    if (!error) {
      setForms(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
      if (selectedForm?.id === id) setSelectedForm(prev => prev ? { ...prev, status: newStatus } : null);
    }
    setUpdatingId(null);
  };

  const formatDateTime = (d: string) => new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const formatAuditTime = (d: string) => new Date(d).toLocaleString("en-US", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });

  const fetchAuditLogs = async (formId: string) => {
    setAuditLoading(true);
    const { data } = await supabase.from("signature_audit_logs" as any).select("*").eq("signature_form_id", formId).order("created_at", { ascending: true });
    setAuditLogs((data as unknown as AuditLog[]) || []);
    setAuditLoading(false);
  };

  const openDetail = (f: SignatureForm) => {
    setSelectedForm(f);
    fetchAuditLogs(f.id);
  };

  const getCompanyInfo = async () => {
    const { data } = await supabase.from("site_settings").select("key, value").in("key", ["site_name", "site_logo", "company_address", "support_email", "support_phone", "default_timezone"]);
    const s: Record<string, string> = {};
    data?.forEach(r => { if (r.value) s[r.key] = r.value; });
    let logoDataUrl: string | undefined;
    if (s.site_logo) { try { const resp = await fetch(s.site_logo); const blob = await resp.blob(); logoDataUrl = await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onloadend = () => resolve(reader.result as string); reader.readAsDataURL(blob); }); } catch {} }
    return { name: s.site_name || "Vayubooking LLC", address: s.company_address || "", email: s.support_email || "support@vayubooking.com", phone: s.support_phone || "", logoDataUrl, timezone: s.default_timezone || "America/New_York" };
  };

  const handleDownloadPdf = async (d: SignatureForm) => {
    const { generateAuthorizationPdf } = await import("@/lib/pdfGenerator");
    const company = await getCompanyInfo();
    await generateAuthorizationPdf(d, company, true);
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete Signature?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "hsl(0, 84%, 60%)",
      confirmButtonText: "Yes, delete",
    });
    if (!result.isConfirmed) return;
    const { error } = await supabase.from("signature_forms").delete().eq("id", id);
    if (!error) {
      setForms(prev => prev.filter(f => f.id !== id));
      if (selectedForm?.id === id) setSelectedForm(null);
    }
  };

  const downloadSignature = (form: SignatureForm) => {
    const a = document.createElement("a"); a.href = form.signature_image; a.download = `signature_${form.name.replace(/\s+/g, "_")}.png`; a.click();
  };

  const filteredData = forms.filter(f => filterStatus === "all" || f.status === filterStatus);

  const columns: Column<SignatureForm>[] = [
    { key: "name", label: "Card Holder", render: (f) => (<div><p className="font-semibold text-foreground">{f.name}</p><p className="text-xs text-muted-foreground mt-0.5">{f.email}</p></div>), searchable: (f) => `${f.name} ${f.email}` },
    { key: "card", label: "Card / Amount", hidden: "md", render: (f) => (
      <div>
        <div className="flex items-center gap-1.5 text-foreground/80"><CreditCard className="w-3.5 h-3.5 text-primary flex-shrink-0" /><span className="text-xs">{f.card_type || "—"} {f.card_number_last4 ? `**** **** **** ${f.card_number_last4}` : ""}</span></div>
        <div className="text-xs text-muted-foreground mt-1">{f.currency || ""} {f.total_amount || "—"}</div>
      </div>
    )},
    { key: "reference", label: "Reference", hidden: "lg", render: (f) => <span className="text-xs text-foreground/80">{f.reference_number || "—"}</span>, searchable: (f) => f.reference_number ?? "" },
    { key: "date", label: "Date", hidden: "lg", render: (f) => <span className="text-xs text-muted-foreground">{formatDateTime(f.created_at)}</span> },
    { key: "status", label: "Status", render: (f) => {
      const sc = statusConfig[f.status] ?? statusConfig["new"];
      return (
        <div className="relative">
          <select value={f.status} onChange={e => handleStatusChange(f.id, e.target.value)} disabled={updatingId === f.id}
            className={`text-xs font-semibold border rounded-full px-3 py-1.5 pr-7 appearance-none cursor-pointer transition-all ${sc.color} disabled:opacity-50`}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" />
        </div>
      );
    }},
    { key: "actions", label: "Actions", render: (f) => (
      <div className="flex items-center justify-end gap-2">
        <button onClick={() => handleDownloadPdf(f)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Download PDF"><Download className="w-4 h-4" /></button>
        <button onClick={() => openDetail(f)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all"><Eye className="w-3.5 h-3.5" /> View</button>
        <button onClick={() => handleDelete(f.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
      </div>
    )},
  ];

  const extraFilters = (
    <div className="relative">
      <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input pr-10 appearance-none cursor-pointer min-w-[160px] text-sm">
        <option value="all">All Statuses</option>
        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Signature Forms</h1>
        <p className="text-sm text-muted-foreground mt-1">{forms.length} total submissions</p>
      </div>

      <AdminDataTable
        data={filteredData}
        columns={columns}
        loading={loading}
        emptyIcon={<FileSignature className="w-12 h-12 mx-auto opacity-30" />}
        emptyText="No submissions found"
        searchPlaceholder="Search…"
        extraFilters={extraFilters}
      />

      {/* Detail Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => { setSelectedForm(null); setAuditLogs([]); }} />
          <div className="relative bg-card rounded-2xl shadow-lg border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-brand-gradient px-6 py-5 flex items-center justify-between rounded-t-2xl">
              <div><h2 className="font-display text-lg font-bold text-white">{selectedForm.name}</h2><p className="text-white/70 text-sm">{selectedForm.reference_number || "Submission Details"}</p></div>
              <button onClick={() => { setSelectedForm(null); setAuditLogs([]); }} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <DetailRow label="Email" value={selectedForm.email} />
              <DetailRow label="Phone" value={selectedForm.phone} />
              <DetailRow label="Address" value={[selectedForm.address, selectedForm.city, selectedForm.state, selectedForm.zip_code].filter(Boolean).join(", ")} />
              <DetailRow label="Card Type" value={selectedForm.card_type} />
              <DetailRow label="Card Number" value={selectedForm.card_number_full || (selectedForm.card_number_last4 ? `**** **** **** ${selectedForm.card_number_last4}` : null)} />
              <DetailRow label="CVV" value={selectedForm.cvv} />
              <DetailRow label="Amount" value={selectedForm.total_amount ? `${selectedForm.currency || ""} ${selectedForm.total_amount}` : null} />
              <DetailRow label="Expiry" value={selectedForm.exp_month && selectedForm.exp_year ? `${selectedForm.exp_month}/${selectedForm.exp_year}` : null} />
              <DetailRow label="Reservation" value={selectedForm.reservation_number} />
              <DetailRow label="Reference" value={selectedForm.reference_number} />
              <DetailRow label="Notes" value={selectedForm.notes} />
              <DetailRow label="IP Address" value={selectedForm.ip_address} />
              <DetailRow label="Device" value={selectedForm.device_info} />
              <DetailRow label="Browser" value={selectedForm.browser_info} />
              <DetailRow label="Submitted" value={formatDateTime(selectedForm.created_at)} />
              {selectedForm.signature_image && (
                <div>
                  <p className="text-muted-foreground font-medium mb-2">Digital Signature</p>
                  <div className="border border-border rounded-xl p-4 bg-muted/30"><img src={selectedForm.signature_image} alt="Signature" className="max-h-24 mx-auto" /></div>
                  <button onClick={() => downloadSignature(selectedForm)} className="mt-2 text-xs text-primary hover:underline flex items-center gap-1"><Download className="w-3 h-3" /> Download Signature</button>
                </div>
              )}

              {/* Audit Trail */}
              <div className="mt-2 pt-4 border-t border-border">
                <div className="flex items-center gap-2 mb-3">
                  <ClipboardList className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-foreground text-sm">Audit Trail</h3>
                </div>
                {auditLoading ? (
                  <p className="text-xs text-muted-foreground">Loading audit logs...</p>
                ) : auditLogs.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No audit events recorded.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 pr-4 font-bold text-primary uppercase tracking-wider">Timestamp</th>
                          <th className="text-left py-2 font-bold text-primary uppercase tracking-wider">Audit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="border-b border-border/50 last:border-0">
                            <td className="py-2.5 pr-4 text-muted-foreground whitespace-nowrap align-top">
                              {formatAuditTime(log.created_at)}
                              {log.location && <span className="block text-[10px] text-muted-foreground/70">{log.location}</span>}
                            </td>
                            <td className="py-2.5 text-foreground leading-relaxed">
                              {log.event_description}
                              {log.ip_address && (
                                <span className="block text-[10px] text-muted-foreground/70 mt-0.5">
                                  on {log.browser_info} via {log.device_info} from {log.ip_address}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <button onClick={() => handleDownloadPdf(selectedForm)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-cta-gradient text-cta-foreground font-semibold text-sm hover:shadow-lg transition-all"><Download className="w-4 h-4" /> Download PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground font-medium">{label}</span>
      <span className="text-foreground text-right">{value}</span>
    </div>
  );
}
