import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Gift } from "lucide-react";
import Swal from "sweetalert2";

type Offer = {
  id: string;
  name: string;
  slug: string;
  coupon_code: string | null;
  status: string;
  created_at: string;
  offer_categories?: { name: string } | null;
};

export default function Offers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOffers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("offers")
      .select("*, offer_categories(name)")
      .order("created_at", { ascending: false });
    if (data) setOffers(data as any);
    setLoading(false);
  };

  useEffect(() => { fetchOffers(); }, []);

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Offer?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) {
      await supabase.from("offers").delete().eq("id", id);
      fetchOffers();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Offer List</h1>
        <button onClick={() => navigate("/admin/offers/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Offer
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : offers.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground"><Gift className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No offers yet</p></div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Category</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Coupon</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Status</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-border">
              {offers.map(o => (
                <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-4 font-semibold text-foreground">{o.name}</td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{(o as any).offer_categories?.name ?? "—"}</td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{o.coupon_code ?? "—"}</td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${o.status === "active" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>{o.status}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleDelete(o.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
