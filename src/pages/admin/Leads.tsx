import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Search, ChevronDown, Eye, X, Download, MessageSquare } from "lucide-react";

type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  type: string;
  status: string;
  message: string | null;
  subject: string | null;
  created_at: string;
  destination: string | null;
  from_city: string | null;
  to_city: string | null;
  departure_date: string | null;
  return_date: string | null;
  adults: number | null;
  children: number | null;
  infants: number | null;
  trip_type: string | null;
  cabin_class: string | null;
  nationality: string | null;
  city: string | null;
  num_travelers: number | null;
  travel_date: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
};

const STATUS_OPTIONS = ["new", "contacted", "closed"];
const TYPE_LABELS: Record<string, string> = {
  flight: "Flight",
  holiday: "Holiday",
  visa: "Visa",
  hotel: "Hotel",
  contact: "Contact",
};

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setLeads(data as Lead[]);
    setLoading(false);
  };

  useEffect(() => { fetchLeads(); }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    const { error } = await supabase.from("enquiries").update({ status: newStatus }).eq("id", id);
    if (!error) {
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: newStatus } : null);
    }
    setUpdatingId(null);
  };

  const filtered = leads.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      (l.phone && l.phone.includes(search));
    const matchType = filterType === "all" || l.type === filterType;
    const matchStatus = filterStatus === "all" || l.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  const exportCSV = () => {
    const headers = ["Name", "Email", "Phone", "Type", "Status", "Date"];
    const rows = filtered.map(l => [l.name, l.email, l.phone ?? "", l.type, l.status, formatDate(l.created_at)]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "leads.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const types = [...new Set(leads.map(l => l.type))];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-sm text-muted-foreground mt-1">{leads.length} total enquiries</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search by name, email, phone…" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" />
        </div>
        <div className="relative">
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="form-input pr-10 appearance-none cursor-pointer min-w-[140px]">
            <option value="all">All Types</option>
            {types.map(t => <option key={t} value={t}>{TYPE_LABELS[t] ?? t}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input pr-10 appearance-none cursor-pointer min-w-[140px]">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No leads found</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Email</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Phone</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Source</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Date</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(lead => (
                  <tr key={lead.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{lead.name}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{lead.email}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{lead.phone ?? "—"}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary capitalize">
                        {TYPE_LABELS[lead.type] ?? lead.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground hidden lg:table-cell">{formatDate(lead.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="relative">
                        <select
                          value={lead.status}
                          onChange={e => handleStatusChange(lead.id, e.target.value)}
                          disabled={updatingId === lead.id}
                          className="text-xs font-semibold border rounded-full px-3 py-1.5 pr-7 appearance-none cursor-pointer bg-muted/50 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-60" />
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => setSelected(lead)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all ml-auto">
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-card rounded-2xl shadow-lg border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="bg-brand-gradient px-6 py-5 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{selected.name}</h2>
                <p className="text-white/70 text-sm capitalize">{TYPE_LABELS[selected.type] ?? selected.type} Enquiry</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <Row label="Email" value={selected.email} />
              <Row label="Phone" value={selected.phone} />
              <Row label="Subject" value={selected.subject} />
              <Row label="Message" value={selected.message} />
              {selected.from_city && <Row label="From" value={selected.from_city} />}
              {selected.to_city && <Row label="To" value={selected.to_city} />}
              {selected.destination && <Row label="Destination" value={selected.destination} />}
              {selected.departure_date && <Row label="Departure" value={formatDate(selected.departure_date)} />}
              {selected.return_date && <Row label="Return" value={formatDate(selected.return_date)} />}
              {selected.adults && <Row label="Adults" value={String(selected.adults)} />}
              {selected.children ? <Row label="Children" value={String(selected.children)} /> : null}
              {selected.trip_type && <Row label="Trip Type" value={selected.trip_type} />}
              {selected.cabin_class && <Row label="Cabin Class" value={selected.cabin_class} />}
              <Row label="Submitted" value={formatDate(selected.created_at)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground font-medium">{label}</span>
      <span className="text-foreground text-right">{value}</span>
    </div>
  );
}
