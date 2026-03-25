import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";
import Swal from "sweetalert2";

type CurrencyRate = { id: string; currency_code: string; currency_name: string; symbol: string; rate_to_inr: number; is_active: boolean; updated_at: string };

export default function AdminCurrencyRates() {
  const [rates, setRates] = useState<CurrencyRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CurrencyRate | null>(null);
  const [form, setForm] = useState({ currency_code: "", currency_name: "", symbol: "", rate_to_inr: "", is_active: true });

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("currency_rates").select("*").order("currency_code");
    setRates((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => { setShowForm(false); setEditing(null); setForm({ currency_code: "", currency_name: "", symbol: "", rate_to_inr: "", is_active: true }); };

  const handleEdit = (r: CurrencyRate) => {
    setEditing(r);
    setForm({ currency_code: r.currency_code, currency_name: r.currency_name, symbol: r.symbol, rate_to_inr: String(r.rate_to_inr), is_active: r.is_active });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.currency_code || !form.currency_name || !form.symbol || !form.rate_to_inr) return toast.error("All fields required");
    const payload = { currency_code: form.currency_code.toUpperCase(), currency_name: form.currency_name, symbol: form.symbol, rate_to_inr: parseFloat(form.rate_to_inr), is_active: form.is_active } as any;
    if (editing) {
      await supabase.from("currency_rates").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("currency_rates").insert(payload);
    }
    toast.success(editing ? "Rate updated!" : "Currency added!");
    resetForm();
    fetchData();
  };

  const handleDelete = async (r: CurrencyRate) => {
    const res = await Swal.fire({ title: "Delete Currency?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (res.isConfirmed) { await supabase.from("currency_rates").delete().eq("id", r.id); fetchData(); }
  };

  const columns: Column<CurrencyRate>[] = [
    { key: "code", label: "Code", render: r => <span className="font-mono font-bold text-foreground">{r.currency_code}</span>, searchable: r => r.currency_code },
    { key: "name", label: "Name", render: r => <span className="text-foreground">{r.currency_name}</span>, searchable: r => r.currency_name },
    { key: "symbol", label: "Symbol", render: r => <span className="text-lg">{r.symbol}</span> },
    { key: "rate", label: "Rate (to INR)", render: r => <span className="font-semibold text-foreground">{r.rate_to_inr}</span> },
    { key: "active", label: "Active", render: r => <span className={`text-xs font-semibold rounded-full px-2 py-1 ${r.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{r.is_active ? "Yes" : "No"}</span> },
    { key: "actions", label: "Actions", render: r => (
      <div className="flex items-center gap-2 justify-end">
        <button onClick={() => handleEdit(r)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(r)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Currency Rates</h1><p className="text-sm text-muted-foreground mt-1">{rates.length} currencies</p></div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Currency</button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-4">
          <p className="text-sm font-semibold text-foreground">{editing ? "Edit Currency" : "New Currency"}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" placeholder="Code (e.g. USD)" value={form.currency_code} onChange={e => setForm({ ...form, currency_code: e.target.value })} className="form-input text-sm uppercase" maxLength={3} />
            <input type="text" placeholder="Name (e.g. US Dollar)" value={form.currency_name} onChange={e => setForm({ ...form, currency_name: e.target.value })} className="form-input text-sm" />
            <input type="text" placeholder="Symbol (e.g. $)" value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value })} className="form-input text-sm" maxLength={3} />
            <input type="number" placeholder="Rate to INR" value={form.rate_to_inr} onChange={e => setForm({ ...form, rate_to_inr: e.target.value })} className="form-input text-sm" step="0.01" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="rounded" /> Active
            </label>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">{editing ? "Update" : "Add Currency"}</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>
          </div>
        </div>
      )}

      <AdminDataTable data={rates} columns={columns} loading={loading} emptyIcon={<DollarSign className="w-12 h-12 mx-auto opacity-30" />} emptyText="No currencies" searchPlaceholder="Search currencies…" />
    </div>
  );
}
