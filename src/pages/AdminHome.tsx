import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  LogOut, Users, Clock, FileCheck, CheckCircle, ArrowRight,
  FileText, TrendingUp, Calendar, Activity
} from "lucide-react";
import logoImg from "@/assets/logo.png";

type Stats = {
  total: number;
  new: number;
  reviewed: number;
  approved: number;
};

type RecentSubmission = {
  id: string;
  name: string;
  email: string;
  status: string;
  created_at: string;
};

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new: { label: "New", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Clock },
  reviewed: { label: "Reviewed", color: "bg-amber-100 text-amber-700 border-amber-200", icon: FileCheck },
  approved: { label: "Approved", color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle },
};

export default function AdminHome() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ total: 0, new: 0, reviewed: 0, approved: 0 });
  const [recent, setRecent] = useState<RecentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayCount, setTodayCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("signature_forms")
        .select("id, name, email, status, created_at")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const all = data as RecentSubmission[];
        setStats({
          total: all.length,
          new: all.filter(f => f.status === "new").length,
          reviewed: all.filter(f => f.status === "reviewed").length,
          approved: all.filter(f => f.status === "approved").length,
        });
        setRecent(all.slice(0, 5));

        const today = new Date().toISOString().slice(0, 10);
        setTodayCount(all.filter(f => f.created_at.slice(0, 10) === today).length);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const formatTime = (d: string) =>
    new Date(d).toLocaleString("en-IN", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Vayubooking" className="h-8 w-auto object-contain" />
            <div className="h-5 w-px bg-border" />
            <nav className="flex items-center gap-1">
              <span className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-primary/10 text-primary">
                Dashboard
              </span>
              <button
                onClick={() => navigate("/admin/submissions")}
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                Submissions
              </button>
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
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Here's an overview of your authorization submissions.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Submissions", value: stats.total, icon: Users, color: "text-primary bg-primary/10", sub: "All time" },
                { label: "New / Pending", value: stats.new, icon: Clock, color: "text-blue-600 bg-blue-50", sub: "Awaiting review" },
                { label: "Reviewed", value: stats.reviewed, icon: FileCheck, color: "text-amber-600 bg-amber-50", sub: "Under process" },
                { label: "Approved", value: stats.approved, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50", sub: "Completed" },
              ].map(({ label, value, icon: Icon, color, sub }) => (
                <div key={label} className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-3xl font-display font-bold text-foreground">{value}</p>
                  <p className="text-sm font-medium text-foreground/70 mt-1">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                </div>
              ))}
            </div>

            {/* Middle row: Today + Quick shortcuts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* Today's activity */}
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
                <p className="text-sm text-muted-foreground mt-1">submissions received today</p>
              </div>

              {/* Approval rate */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Approval Rate</p>
                    <p className="text-xs text-muted-foreground">All-time performance</p>
                  </div>
                </div>
                <p className="text-4xl font-display font-bold text-foreground">
                  {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stats.approved} of {stats.total} approved</p>
              </div>

              {/* Quick Actions */}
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
                    onClick={() => navigate("/admin/submissions")}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted/50 hover:bg-primary/10 text-sm font-medium text-foreground hover:text-primary transition-colors group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      View All Submissions
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  {stats.new > 0 && (
                    <button
                      onClick={() => navigate("/admin/submissions?status=new")}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-sm font-medium text-blue-700 transition-colors group"
                    >
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Review {stats.new} New
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Submissions */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-foreground">Recent Submissions</h2>
                <button
                  onClick={() => navigate("/admin/submissions")}
                  className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {recent.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No submissions yet</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {recent.map((form) => {
                    const sc = statusConfig[form.status] ?? statusConfig["new"];
                    const StatusIcon = sc.icon;
                    return (
                      <div
                        key={form.id}
                        onClick={() => navigate("/admin/submissions")}
                        className="flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                            {form.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{form.name}</p>
                            <p className="text-xs text-muted-foreground">{form.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground hidden sm:block">{formatTime(form.created_at)}</span>
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${sc.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {sc.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
