import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, MessageCircle } from "lucide-react";
import Swal from "sweetalert2";
import AdminDataTable, { Column } from "@/components/admin/AdminDataTable";

type Testimonial = {
  id: string; name: string; company_name: string | null; rating: number;
  type: string; status: string; created_at: string;
};

export default function Testimonials() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
    if (data) setItems(data as any);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Testimonial?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("testimonials").delete().eq("id", id); fetchData(); }
  };

  const renderStars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

  const columns: Column<Testimonial>[] = [
    { key: "name", label: "Name", render: (t) => <span className="font-semibold text-foreground">{t.name}</span>, searchable: (t) => t.name },
    { key: "company", label: "Company", hidden: "md", render: (t) => <span className="text-muted-foreground">{t.company_name ?? "—"}</span>, searchable: (t) => t.company_name ?? "" },
    { key: "rating", label: "Rating", hidden: "md", render: (t) => <span className="text-amber-500">{renderStars(t.rating)}</span> },
    { key: "type", label: "Type", hidden: "sm", render: (t) => <span className="text-muted-foreground">{t.type}</span> },
    { key: "actions", label: "Actions", render: (t) => (
      <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Testimonial List</h1>
        <button onClick={() => navigate("/admin/testimonials/add")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> Add Testimonial</button>
      </div>
      <AdminDataTable data={items} columns={columns} loading={loading} emptyIcon={<MessageCircle className="w-12 h-12 mx-auto opacity-30" />} emptyText="No testimonials yet" searchPlaceholder="Search testimonials…" />
    </div>
  );
}
