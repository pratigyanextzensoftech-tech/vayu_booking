import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Mail, Lock, User, Gift } from "lucide-react";
import logoImg from "@/assets/logo.png";
import PhoneInput from "@/components/PhoneInput";
import { toast } from "sonner";

export default function CustomerSignup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref") || "";

  const [form, setForm] = useState({ name: "", email: "", mobile: "", password: "", confirmPassword: "", referralCode: refCode });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match");

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: { name: form.name.trim(), mobile: form.mobile, referral_code_used: form.referralCode.trim() },
        },
      });

      if (error) { toast.error(error.message); setLoading(false); return; }

      if (data.user) {
        // Update profile with mobile
        await supabase.from("profiles").update({ mobile: form.mobile || null }).eq("user_id", data.user.id);
        // Assign customer role
        await supabase.from("user_roles").insert({ user_id: data.user.id, role: "customer" as any });

        // Handle referral
        if (form.referralCode.trim()) {
          const { data: referrer } = await supabase.from("profiles").select("id, user_id, wallet_balance").eq("referral_code", form.referralCode.trim().toUpperCase()).single();
          if (referrer) {
            const { data: settings } = await supabase.from("referral_settings").select("key, value");
            const settingsMap = Object.fromEntries((settings || []).map(s => [s.key, s.value]));
            const enabled = settingsMap.referral_enabled === "true";
            if (enabled) {
              const referrerBonus = parseFloat(settingsMap.referrer_bonus || "100");
              const refereeBonus = parseFloat(settingsMap.referee_bonus || "50");
              const { data: myProfile } = await supabase.from("profiles").select("id").eq("user_id", data.user.id).single();
              if (myProfile) {
                await supabase.from("profiles").update({
                  referred_by: referrer.id,
                  wallet_balance: refereeBonus,
                } as any).eq("id", myProfile.id);
                await supabase.from("profiles").update({
                  referral_bonus_earned: (referrer as any).referral_bonus_earned + referrerBonus,
                  wallet_balance: ((referrer as any).wallet_balance || 0) + referrerBonus,
                } as any).eq("id", referrer.id);
                await supabase.from("referral_transactions").insert({
                  referrer_id: referrer.id,
                  referee_id: myProfile.id,
                  referrer_bonus: referrerBonus,
                  referee_bonus: refereeBonus,
                } as any);
              }
            }
          }
        }
      }

      toast.success("Account created! Please check your email to verify.");
      navigate("/customer/login");
    } catch {
      toast.error("Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-gradient opacity-5 pointer-events-none" />
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-brand-gradient px-8 py-6 text-center">
            <Link to="/"><img src={logoImg} alt="Vayubooking" className="h-10 w-auto object-contain mx-auto mb-3 brightness-0 invert" /></Link>
            <h1 className="font-display text-xl font-bold text-white">Create Account</h1>
            <p className="text-white/70 text-sm mt-1">Join Vayubooking for exclusive deals</p>
          </div>

          <div className="px-8 py-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="text" value={form.name} onChange={e => update("name", e.target.value)} required placeholder="John Doe" className="form-input pl-10" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="email" value={form.email} onChange={e => update("email", e.target.value)} required placeholder="you@example.com" className="form-input pl-10" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="tel" value={form.mobile} onChange={e => update("mobile", e.target.value)} placeholder="+91 98765 43210" className="form-input pl-10" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type={showPass ? "text" : "password"} value={form.password} onChange={e => update("password", e.target.value)} required placeholder="••••••" className="form-input pl-10 pr-10" />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Confirm</label>
                  <input type="password" value={form.confirmPassword} onChange={e => update("confirmPassword", e.target.value)} required placeholder="••••••" className="form-input" />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Referral Code (optional)</label>
                <div className="relative">
                  <Gift className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="text" value={form.referralCode} onChange={e => update("referralCode", e.target.value)} placeholder="Enter referral code" className="form-input pl-10 uppercase" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground hover:shadow-lg hover:scale-[1.01] transition-all duration-200 disabled:opacity-60">
                {loading ? "Creating Account…" : "Sign Up"}
              </button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-5">
              Already have an account? <Link to="/customer/login" className="text-primary font-semibold hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
