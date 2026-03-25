import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Ticket, Gift, Wallet, Copy } from "lucide-react";
import { toast } from "sonner";

export default function DashboardHome() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ bookings: 0, referrals: 0 });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      setProfile(p);
      const { count: bCount } = await supabase.from("bookings").select("id", { count: "exact", head: true }).eq("user_id", user.id);
      const { data: myProfile } = await supabase.from("profiles").select("id").eq("user_id", user.id).single();
      let refCount = 0;
      if (myProfile) {
        const { count } = await supabase.from("referral_transactions").select("id", { count: "exact", head: true }).eq("referrer_id", myProfile.id);
        refCount = count || 0;
      }
      setStats({ bookings: bCount || 0, referrals: refCount });
    };
    load();
  }, [user]);

  const copyReferral = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(`${window.location.origin}/customer/signup?ref=${profile.referral_code}`);
      toast.success("Referral link copied!");
    }
  };

  const cards = [
    { label: "My Bookings", value: stats.bookings, icon: Ticket, color: "bg-primary/10 text-primary" },
    { label: "Referrals", value: stats.referrals, icon: Gift, color: "bg-green-100 text-green-600" },
    { label: "Wallet Balance", value: `₹${(profile as any)?.wallet_balance || 0}`, icon: Wallet, color: "bg-amber-100 text-amber-600" },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-1">Welcome, {profile?.name || "User"}!</h1>
      <p className="text-sm text-muted-foreground mb-6">Here's your account overview</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
              <p className="text-xl font-bold text-foreground">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {profile?.referral_code && (
        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-foreground mb-2">Your Referral Code</h2>
          <p className="text-sm text-muted-foreground mb-3">Share your code and earn bonuses when friends sign up!</p>
          <div className="flex items-center gap-3">
            <div className="bg-muted px-4 py-2.5 rounded-xl font-mono text-lg font-bold text-foreground tracking-widest">{profile.referral_code}</div>
            <button onClick={copyReferral} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              <Copy className="w-4 h-4" /> Copy Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
