import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Search, Eye, CheckCircle, Clock, FileCheck,
  ChevronDown, X, Download, FileSignature
} from "lucide-react";
import { jsPDF } from "jspdf";

type SignatureForm = {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternate_phone: string | null;
  nationality: string | null;
  address: string;
  travel_type: string | null;
  origin: string | null;
  destination: string | null;
  departure_date: string | null;
  return_date: string | null;
  num_travelers: number;
  notes: string | null;
  status: string;
  created_at: string;
  signature_image: string;
  terms_agreed: boolean;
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
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedForm, setSelectedForm] = useState<SignatureForm | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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

  const filtered = forms.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase()) ||
      f.phone.includes(search);
    const matchStatus = filterStatus === "all" || f.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const formatDateTime = (d: string) => new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const handleDownloadPdf = (d: SignatureForm) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();

    doc.setFillColor(30, 115, 210);
    doc.rect(0, 0, W, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Booking Authorization Form", W / 2, 13, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Vayubooking — we for vayu!", W / 2, 21, { align: "center" });

    doc.setTextColor(30, 30, 30);
    let y = 42;

    const section = (title: string) => {
      doc.setFillColor(240, 246, 255);
      doc.rect(14, y - 5, W - 28, 9, "F");
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 115, 210);
      doc.text(title, 16, y);
      doc.setTextColor(30, 30, 30);
      y += 7;
    };

    const row = (label: string, value: string) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(label + ":", 16, y);
      doc.setFont("helvetica", "normal");
      doc.text(value || "—", 70, y);
      y += 7;
    };

    section("Personal Details");
    row("Full Name", d.name);
    row("Email", d.email);
    row("Phone", d.phone);
    row("Nationality", d.nationality ?? "—");
    y += 3;

    section("Travel Details");
    row("Travel Type", d.travel_type?.toUpperCase() ?? "—");
    row("From", d.origin ?? "—");
    row("To", d.destination ?? "—");
    if (d.departure_date) row("Departure", formatDate(d.departure_date));
    if (d.return_date) row("Return", formatDate(d.return_date));
    row("Travelers", d.num_travelers + " Traveler(s)");
    y += 3;

    section("Digital Signature");
    if (d.signature_image) {
      try { doc.addImage(d.signature_image, "PNG", 16, y, 80, 30); y += 35; } catch {}
    }
    doc.setFontSize(9);
    doc.text("Submitted: " + formatDateTime(d.created_at), 16, y);

    doc.save(`VayuBooking_Authorization_${d.name.replace(/\s+/g, "_")}.pdf`);
  };

  const downloadSignature = (form: SignatureForm) => {
    const a = document.createElement("a");
    a.href = form.signature_image;
    a.download = `signature_${form.name.replace(/\s+/g, "_")}.png`;
    a.click();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Signature Forms</h1>
        <p className="text-sm text-muted-foreground mt-1">{forms.length} total submissions</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input pr-10 appearance-none cursor-pointer min-w-[160px]">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <FileSignature className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No submissions found</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Email</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Date</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(form => {
                  const sc = statusConfig[form.status] ?? statusConfig["new"];
                  return (
                    <tr key={form.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">{form.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{form.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{form.email}</td>
                      <td className="px-5 py-4 text-xs text-muted-foreground hidden lg:table-cell">{formatDateTime(form.created_at)}</td>
                      <td className="px-5 py-4">
                        <div className="relative">
                          <select
                            value={form.status}
                            onChange={e => handleStatusChange(form.id, e.target.value)}
                            disabled={updatingId === form.id}
                            className={`text-xs font-semibold border rounded-full px-3 py-1.5 pr-7 appearance-none cursor-pointer transition-all ${sc.color} disabled:opacity-50`}
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleDownloadPdf(form)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Download PDF">
                            <Download className="w-4 h-4" />
                          </button>
                          <button onClick={() => setSelectedForm(form)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all">
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setSelectedForm(null)} />
          <div className="relative bg-card rounded-2xl shadow-lg border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-brand-gradient px-6 py-5 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{selectedForm.name}</h2>
                <p className="text-white/70 text-sm">Submission Details</p>
              </div>
              <button onClick={() => setSelectedForm(null)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <DetailRow label="Email" value={selectedForm.email} />
              <DetailRow label="Phone" value={selectedForm.phone} />
              <DetailRow label="Alt Phone" value={selectedForm.alternate_phone} />
              <DetailRow label="Nationality" value={selectedForm.nationality} />
              <DetailRow label="Address" value={selectedForm.address} />
              <DetailRow label="Travel Type" value={selectedForm.travel_type} />
              <DetailRow label="Origin" value={selectedForm.origin} />
              <DetailRow label="Destination" value={selectedForm.destination} />
              {selectedForm.departure_date && <DetailRow label="Departure" value={formatDate(selectedForm.departure_date)} />}
              {selectedForm.return_date && <DetailRow label="Return" value={formatDate(selectedForm.return_date)} />}
              <DetailRow label="Travelers" value={String(selectedForm.num_travelers)} />
              <DetailRow label="Notes" value={selectedForm.notes} />
              <DetailRow label="Submitted" value={formatDateTime(selectedForm.created_at)} />

              {selectedForm.signature_image && (
                <div>
                  <p className="text-muted-foreground font-medium mb-2">Digital Signature</p>
                  <div className="border border-border rounded-xl p-4 bg-muted/30">
                    <img src={selectedForm.signature_image} alt="Signature" className="max-h-24 mx-auto" />
                  </div>
                  <button onClick={() => downloadSignature(selectedForm)} className="mt-2 text-xs text-primary hover:underline flex items-center gap-1">
                    <Download className="w-3 h-3" /> Download Signature
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground font-medium">{label}</span>
      <span className="text-foreground text-right">{value}</span>
    </div>
  );
}
