import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Ticket, Plus, Filter } from "lucide-react";
import { format } from "date-fns";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import Swal from "sweetalert2";

type Booking = {
  id: string; booking_id: string; user_id: string; booking_type: string;
  booking_date: string; travel_date: string | null; from_location: string | null;
  to_location: string | null; passengers: number; amount: number; currency: string;
  status: string; payment_status: string; notes: string | null;
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    user_email: "", booking_type: "flight", travel_date: "", from_location: "", to_location: "",
    passengers: "1", amount: "", currency: "INR", status: "pending", payment_status: "unpaid", notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [profiles, setProfiles] = useState<Record<string, string>>({});

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("bookings").select("*").order("booking_date", { ascending: false });
    setBookings((data as any) || []);
    const { data: profs } = await supabase.from("profiles").select("user_id, name");
    const map: Record<string, string> = {};
    (profs || []).forEach((p: any) => { map[p.user_id] = p.name; });
    setProfiles(map);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const generateBookingId = () => `VB${Date.now().toString(36).toUpperCase()}`;

  const handleCreate = async () => {
    if (!form.user_email || !form.amount) return Swal.fire("Error", "Email and amount are required", "error");
    setSaving(true);

    // Find user by email
    const { data: prof } = await supabase.from("profiles").select("user_id").eq("name", form.user_email).limit(1);
    // Try to find by scanning - for now use the email to find in auth metadata via profiles
    // Simplified: admin enters user_id directly or we look up
    const userId = prof?.[0]?.user_id;

    await supabase.from("bookings").insert({
      booking_id: generateBookingId(),
      user_id: userId || "00000000-0000-0000-0000-000000000000",
      booking_type: form.booking_type,
      travel_date: form.travel_date || null,
      from_location: form.from_location || null,
      to_location: form.to_location || null,
      passengers: parseInt(form.passengers) || 1,
      amount: parseFloat(form.amount) || 0,
      currency: form.currency,
      status: form.status,
      payment_status: form.payment_status,
      notes: form.notes || null,
    } as any);

    setSaving(false);
    setShowForm(false);
    fetchData();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("bookings").update({ status } as any).eq("id", id);
    fetchData();
  };

  const updatePayment = async (id: string, payment_status: string) => {
    await supabase.from("bookings").update({ payment_status } as any).eq("id", id);
    fetchData();
  };

  const statusColors: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  const columns: Column<Booking>[] = [
    { key: "booking_id", label: "Booking ID", render: b => <span className="font-mono text-xs font-bold text-foreground">{b.booking_id}</span>, searchable: b => b.booking_id },
    { key: "user", label: "Customer", render: b => <span className="text-sm text-foreground">{profiles[b.user_id] || b.user_id.slice(0, 8)}</span> },
    { key: "type", label: "Type", hidden: "md", render: b => <span className="capitalize text-sm">{b.booking_type}</span> },
    { key: "amount", label: "Amount", render: b => <span className="font-semibold text-foreground">{b.currency} {b.amount}</span> },
    { key: "status", label: "Status", render: b => (
      <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)} className={`text-xs font-semibold rounded-full px-2 py-1 border-0 cursor-pointer ${statusColors[b.status] || "bg-muted"}`}>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="cancelled">Cancelled</option>
      </select>
    )},
    { key: "payment", label: "Payment", render: b => (
      <select value={b.payment_status} onChange={e => updatePayment(b.id, e.target.value)} className="text-xs font-medium rounded-lg px-2 py-1 border border-border bg-card cursor-pointer">
        <option value="unpaid">Unpaid</option>
        <option value="paid">Paid</option>
        <option value="refunded">Refunded</option>
      </select>
    )},
    { key: "date", label: "Date", hidden: "md", render: b => <span className="text-xs text-muted-foreground">{format(new Date(b.booking_date), "dd MMM yy")}</span> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Bookings</h1><p className="text-sm text-muted-foreground mt-1">{bookings.length} bookings</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Booking
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">New Booking</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" placeholder="Customer Name" value={form.user_email} onChange={e => setForm({ ...form, user_email: e.target.value })} className="form-input text-sm" />
            <select value={form.booking_type} onChange={e => setForm({ ...form, booking_type: e.target.value })} className="form-input text-sm">
              <option value="flight">Flight</option><option value="hotel">Hotel</option><option value="holiday">Holiday</option><option value="visa">Visa</option>
            </select>
            <input type="date" placeholder="Travel Date" value={form.travel_date} onChange={e => setForm({ ...form, travel_date: e.target.value })} className="form-input text-sm" />
            <input type="text" placeholder="From" value={form.from_location} onChange={e => setForm({ ...form, from_location: e.target.value })} className="form-input text-sm" />
            <input type="text" placeholder="To" value={form.to_location} onChange={e => setForm({ ...form, to_location: e.target.value })} className="form-input text-sm" />
            <input type="number" placeholder="Passengers" value={form.passengers} onChange={e => setForm({ ...form, passengers: e.target.value })} className="form-input text-sm" />
            <input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="form-input text-sm" />
            <select value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} className="form-input text-sm">
              <option value="INR">INR</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option>
            </select>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="form-input text-sm">
              <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
            </select>
            <select value={form.payment_status} onChange={e => setForm({ ...form, payment_status: e.target.value })} className="form-input text-sm">
              <option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="refunded">Refunded</option>
            </select>
            <input type="text" placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="form-input text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">{saving ? "Saving…" : "Create Booking"}</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
      )}

      <AdminDataTable data={bookings} columns={columns} loading={loading} emptyIcon={<Ticket className="w-12 h-12 mx-auto opacity-30" />} emptyText="No bookings yet" searchPlaceholder="Search bookings…" />
    </div>
  );
}
