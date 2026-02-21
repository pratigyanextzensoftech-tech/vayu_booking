import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  LogOut, Search, Eye, CheckCircle, Clock, FileCheck,
  Users, Calendar, MapPin, Phone, Mail, Globe, Plane,
  ChevronDown, X, Download
} from "lucide-react";
import { jsPDF } from "jspdf";
import logoImg from "@/assets/logo.png";

type SignatureForm = {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternate_phone: string | null;
  nationality: string;
  address: string;
  travel_type: string;
  origin: string;
  destination: string;
  departure_date: string;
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

export default function AdminDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [forms, setForms] = useState<SignatureForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState(searchParams.get("status") || "all");
  const [selectedForm, setSelectedForm] = useState<SignatureForm | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchForms = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("signature_forms")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setForms(data as SignatureForm[]);
    setLoading(false);
  };

  useEffect(() => { fetchForms(); }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const { error } = await supabase
      .from("signature_forms")
      .update({ status: newStatus })
      .eq("id", id);
    if (!error) {
      setForms(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
      if (selectedForm?.id === id) setSelectedForm(prev => prev ? { ...prev, status: newStatus } : null);
    }
    setUpdatingId(null);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const filteredForms = forms.filter(f => {
    const matchesSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase()) ||
      f.destination.toLowerCase().includes(search.toLowerCase()) ||
      f.phone.includes(search);
    const matchesStatus = filterStatus === "all" || f.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: forms.length,
    new: forms.filter(f => f.status === "new").length,
    reviewed: forms.filter(f => f.status === "reviewed").length,
    approved: forms.filter(f => f.status === "approved").length,
  };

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
    row("Nationality", d.nationality);
    y += 3;

    section("Travel Details");
    row("Travel Type", d.travel_type?.toUpperCase());
    row("From", d.origin);
    row("To", d.destination);
    row("Departure Date", formatDate(d.departure_date));
    if (d.return_date) row("Return Date", formatDate(d.return_date));
    row("No. of Travelers", d.num_travelers + " Traveler(s)");
    y += 3;

    section("Declaration");
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(80, 80, 80);
    const decl = "I confirm that the above information is correct and I authorize the booking and related processes.";
    const lines = doc.splitTextToSize(decl, W - 32);
    doc.text(lines, 16, y);
    y += lines.length * 5 + 5;

    doc.setTextColor(30, 30, 30);
    section("Digital Signature");
    if (d.signature_image) {
      try { doc.addImage(d.signature_image, "PNG", 16, y, 80, 30); y += 35; } catch {}
    }
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120, 120, 120);
    doc.text("Submitted on: " + formatDateTime(d.created_at), 16, y);

    const pageH = doc.internal.pageSize.getHeight();
    doc.setFillColor(30, 115, 210);
    doc.rect(0, pageH - 15, W, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text("Vayubooking | we for vayu! | www.vayubooking.com", W / 2, pageH - 6, { align: "center" });

    doc.save(`VayuBooking_Authorization_${d.name.replace(/\s+/g, "_")}.pdf`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Vayubooking" className="h-8 w-auto object-contain" />
            <div className="h-5 w-px bg-border" />
            <nav className="flex items-center gap-1">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                Dashboard
              </button>
              <span className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-primary/10 text-primary">
                Submissions
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden md:block">{user?.email}</span>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">Signature Form Submissions</h1>
          <p className="text-muted-foreground text-sm mt-1">View, manage and update authorization form statuses</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total", value: stats.total, icon: Users, color: "text-primary bg-primary/10" },
            { label: "New", value: stats.new, icon: Clock, color: "text-blue-600 bg-blue-50" },
            { label: "Reviewed", value: stats.reviewed, icon: FileCheck, color: "text-amber-600 bg-amber-50" },
            { label: "Approved", value: stats.approved, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, phone or destination…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input pl-10"
            />
          </div>
          <div className="relative">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="form-input pr-10 appearance-none cursor-pointer min-w-[160px]"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredForms.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No submissions found</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Traveller</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Route</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Departure</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Submitted</th>
                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredForms.map((form) => {
                    const sc = statusConfig[form.status] ?? statusConfig["new"];
                    const StatusIcon = sc.icon;
                    return (
                      <tr key={form.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-foreground">{form.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{form.email}</p>
                          <p className="text-xs text-muted-foreground">{form.phone}</p>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <div className="flex items-center gap-1.5 text-foreground/80">
                            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span className="text-xs">{form.origin} → {form.destination}</span>
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <Plane className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground capitalize">{form.travel_type} · {form.num_travelers} pax</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell text-xs text-foreground/80">
                          {formatDate(form.departure_date)}
                          {form.return_date && <div className="text-muted-foreground mt-0.5">↩ {formatDate(form.return_date)}</div>}
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell text-xs text-muted-foreground">
                          {formatDateTime(form.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="relative">
                            <select
                              value={form.status}
                              onChange={e => handleStatusChange(form.id, e.target.value)}
                              disabled={updatingId === form.id}
                              className={`text-xs font-semibold border rounded-full px-3 py-1.5 pr-7 appearance-none cursor-pointer transition-all ${sc.color} disabled:opacity-50`}
                            >
                              {STATUS_OPTIONS.map(s => (
                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" />
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleDownloadPdf(form)}
                              className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setSelectedForm(form)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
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
      </div>

      {/* Detail Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setSelectedForm(null)} />
          <div className="relative bg-card rounded-2xl shadow-lg border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="bg-brand-gradient px-6 py-5 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{selectedForm.name}</h2>
                <p className="text-white/70 text-sm">Submission Details</p>
              </div>
              <button onClick={() => setSelectedForm(null)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status bar */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  {(() => { const sc = statusConfig[selectedForm.status] ?? statusConfig["new"]; const Icon = sc.icon; return <span className={`inline-flex items-center gap-1.5 text-xs font-semibold border rounded-full px-3 py-1.5 ${sc.color}`}><Icon className="w-3.5 h-3.5" />{sc.label}</span>; })()}
                  <span className="text-xs text-muted-foreground">{formatDateTime(selectedForm.created_at)}</span>
                </div>
                <div className="flex gap-2">
                  {STATUS_OPTIONS.filter(s => s !== selectedForm.status).map(s => {
                    const sc = statusConfig[s];
                    return (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(selectedForm.id, s)}
                        disabled={updatingId === selectedForm.id}
                        className={`text-xs font-semibold border rounded-full px-3 py-1.5 transition-all hover:scale-105 ${sc.color} disabled:opacity-50`}
                      >
                        Mark {sc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: Users, label: "Full Name", value: selectedForm.name },
                  { icon: Mail, label: "Email", value: selectedForm.email },
                  { icon: Phone, label: "Phone", value: selectedForm.phone },
                  { icon: Phone, label: "Alt. Phone", value: selectedForm.alternate_phone || "—" },
                  { icon: Globe, label: "Nationality", value: selectedForm.nationality },
                  { icon: MapPin, label: "Address", value: selectedForm.address },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50 border border-border">
                    <Icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium text-foreground mt-0.5 break-all">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Travel details */}
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2"><Plane className="w-4 h-4" /> Travel Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ["Type", selectedForm.travel_type],
                    ["Route", `${selectedForm.origin} → ${selectedForm.destination}`],
                    ["Departure", formatDate(selectedForm.departure_date)],
                    ["Return", selectedForm.return_date ? formatDate(selectedForm.return_date) : "One-way"],
                    ["Travelers", `${selectedForm.num_travelers} pax`],
                    ["Terms Agreed", selectedForm.terms_agreed ? "Yes ✓" : "No"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-xs text-muted-foreground">{k}</p>
                      <p className="font-medium text-foreground capitalize">{v}</p>
                    </div>
                  ))}
                </div>
                {selectedForm.notes && (
                  <div className="mt-3 pt-3 border-t border-primary/20">
                    <p className="text-xs text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm text-foreground">{selectedForm.notes}</p>
                  </div>
                )}
              </div>

              {/* Signature */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Digital Signature</h3>
                <div className="bg-white border border-border rounded-xl p-4 flex items-center justify-center min-h-[100px]">
                  {selectedForm.signature_image ? (
                    <img src={selectedForm.signature_image} alt="Signature" className="max-h-24 object-contain" />
                  ) : (
                    <span className="text-muted-foreground text-sm">No signature found</span>
                  )}
                </div>
              </div>

              {/* Download */}
              <button
                onClick={() => handleDownloadPdf(selectedForm)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-cta-gradient text-cta-foreground font-semibold text-sm hover:shadow-lg hover:scale-[1.01] transition-all"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
