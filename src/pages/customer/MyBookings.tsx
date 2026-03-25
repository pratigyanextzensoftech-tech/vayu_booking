import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Ticket, Download, Filter } from "lucide-react";
import { format } from "date-fns";
import jsPDF from "jspdf";

type Booking = {
  id: string; booking_id: string; booking_type: string; booking_date: string;
  travel_date: string | null; from_location: string | null; to_location: string | null;
  passengers: number; amount: number; currency: string; status: string;
  payment_status: string; details: any; notes: string | null;
};

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  confirmed: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      let q = supabase.from("bookings").select("*").eq("user_id", user.id).order("booking_date", { ascending: false });
      if (statusFilter !== "all") q = q.eq("status", statusFilter);
      const { data } = await q;
      setBookings((data as any) || []);
      setLoading(false);
    };
    load();
  }, [user, statusFilter]);

  const downloadInvoice = (b: Booking) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Vayubooking - Invoice", 20, 25);
    doc.setFontSize(11);
    doc.text(`Booking ID: ${b.booking_id}`, 20, 40);
    doc.text(`Type: ${b.booking_type}`, 20, 48);
    doc.text(`Date: ${format(new Date(b.booking_date), "dd MMM yyyy")}`, 20, 56);
    doc.text(`From: ${b.from_location || "-"}`, 20, 64);
    doc.text(`To: ${b.to_location || "-"}`, 20, 72);
    doc.text(`Passengers: ${b.passengers}`, 20, 80);
    doc.text(`Amount: ${b.currency} ${b.amount}`, 20, 88);
    doc.text(`Status: ${b.status}`, 20, 96);
    doc.text(`Payment: ${b.payment_status}`, 20, 104);
    doc.save(`invoice_${b.booking_id}.pdf`);
  };

  const cancelBooking = async (b: Booking) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    await supabase.from("bookings").update({ status: "cancelled" } as any).eq("id", b.id);
    setBookings(prev => prev.map(bk => bk.id === b.id ? { ...bk, status: "cancelled" } : bk));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">My Bookings</h1>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="form-input text-sm py-1.5 w-auto">
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-muted-foreground">No bookings yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-muted-foreground">#{b.booking_id}</p>
                  <p className="font-display font-bold text-foreground capitalize">{b.booking_type} Booking</p>
                </div>
                <span className={`inline-flex text-xs font-semibold border rounded-full px-3 py-1 capitalize ${statusColors[b.status] || "bg-muted text-muted-foreground"}`}>{b.status}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-4">
                <div><p className="text-xs text-muted-foreground">Date</p><p className="font-medium text-foreground">{format(new Date(b.booking_date), "dd MMM yyyy")}</p></div>
                <div><p className="text-xs text-muted-foreground">Route</p><p className="font-medium text-foreground">{b.from_location || "-"} → {b.to_location || "-"}</p></div>
                <div><p className="text-xs text-muted-foreground">Amount</p><p className="font-medium text-foreground">{b.currency} {b.amount}</p></div>
                <div><p className="text-xs text-muted-foreground">Payment</p><p className="font-medium text-foreground capitalize">{b.payment_status}</p></div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => downloadInvoice(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                  <Download className="w-3 h-3" /> Invoice
                </button>
                {b.status === "pending" && (
                  <button onClick={() => cancelBooking(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
