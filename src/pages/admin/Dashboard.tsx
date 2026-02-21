import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Users, Clock, FileCheck, CheckCircle, ArrowRight,
  FileText, TrendingUp, Calendar, Activity, FileSignature, MessageSquare
} from "lucide-react";

type Stats = { total: number; new: number; reviewed: number; approved: number };

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sigStats, setSigStats] = useState<Stats>({ total: 0, new: 0, reviewed: 0, approved: 0 });
  const [leadCount, setLeadCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [sigRes, leadRes] = await Promise.all([
        supabase.from("signature_forms").select("id, status, created_at"),
        supabase.from("enquiries").select("id", { count: "exact", head: true }),
      ]);

      if (sigRes.data) {
        const all = sigRes.data;
        setSigStats({
          total: all.length,
          new: all.filter(f => f.status === "new").length,
          reviewed: all.filter(f => f.status === "reviewed").length,
          approved: all.filter(f => f.status === "approved").length,
        });
        const today = new Date().toISOString().slice(0, 10);
        setTodayCount(all.filter(f => f.created_at.slice(0, 10) === today).length);
      }

      setLeadCount(leadRes.count ?? 0);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}!
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here's an overview of your website.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Signature Forms", value: sigStats.total, icon: FileSignature, color: "text-primary bg-primary/10" },
          { label: "New Signatures", value: sigStats.new, icon: Clock, color: "text-blue-600 bg-blue-50" },
          { label: "Approved", value: sigStats.approved, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
          { label: "Total Leads", value: leadCount, icon: MessageSquare, color: "text-amber-600 bg-amber-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-display font-bold text-foreground">{value}</p>
            <p className="text-sm font-medium text-foreground/70 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Today</p>
              <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</p>
            </div>
          </div>
          <p className="text-4xl font-display font-bold text-foreground">{todayCount}</p>
          <p className="text-sm text-muted-foreground mt-1">signatures received today</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Approval Rate</p>
              <p className="text-xs text-muted-foreground">All-time</p>
            </div>
          </div>
          <p className="text-4xl font-display font-bold text-foreground">
            {sigStats.total > 0 ? Math.round((sigStats.approved / sigStats.total) * 100) : 0}%
          </p>
          <p className="text-sm text-muted-foreground mt-1">{sigStats.approved} of {sigStats.total} approved</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Quick Actions</p>
              <p className="text-xs text-muted-foreground">Jump to key areas</p>
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => navigate("/admin/signatures")}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted/50 hover:bg-primary/10 text-sm font-medium text-foreground hover:text-primary transition-colors group"
            >
              <span className="flex items-center gap-2"><FileSignature className="w-4 h-4" /> Signatures</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button
              onClick={() => navigate("/admin/leads")}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted/50 hover:bg-primary/10 text-sm font-medium text-foreground hover:text-primary transition-colors group"
            >
              <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Leads</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
