import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Gift, Copy, Users } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function MyReferrals() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [refereeNames, setRefereeNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      setProfile(p);
      if (p) {
        const { data: txns } = await supabase.from("referral_transactions").select("*").eq("referrer_id", p.id).order("created_at", { ascending: false });

        setTransactions(txns || []);
        // Get referee names
        const refereeIds = (txns || []).map((t: any) => t.referee_id);
        if (refereeIds.length > 0) {
          const { data: refs } = await supabase.from("profiles").select("id, name").in("id", refereeIds);
          const nameMap: Record<string, string> = {};
          (refs || []).forEach((r: any) => { nameMap[r.id] = r.name; });
          setRefereeNames(nameMap);
        }
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const copyLink = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(`${window.location.origin}/customer/signup?ref=${profile.referral_code}`);
      toast.success("Referral link copied!");
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">My Referrals</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Referral Code</p>
          <p className="text-2xl font-mono font-bold text-primary tracking-widest">{profile?.referral_code || "-"}</p>
          <button onClick={copyLink} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            <Copy className="w-3 h-3" /> Copy Link
          </button>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Referrals</p>
          <p className="text-2xl font-bold text-foreground">{transactions.length}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-xs text-muted-foreground font-medium mb-1">Total Earned</p>
          <p className="text-2xl font-bold text-green-600">₹{(profile as any)?.referral_bonus_earned || 0}</p>
        </div>
      </div>

      <h2 className="font-display text-lg font-bold text-foreground mb-4">Referral History</h2>
      {transactions.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground">No referrals yet. Share your code to earn bonuses!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((t: any) => (
            <div key={t.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{refereeNames[t.referee_id] || "User"} signed up</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(t.created_at), "dd MMM yyyy")}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-green-600">+₹{t.referrer_bonus}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
