import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Mail, ArrowLeft } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { toast } from "sonner";

export default function CustomerForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/customer/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Password reset email sent!");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-gradient opacity-5 pointer-events-none" />
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-brand-gradient px-8 py-6 text-center">
            <Link to="/"><img src={logoImg} alt="Vayubooking" className="h-10 w-auto object-contain mx-auto mb-3 brightness-0 invert" /></Link>
            <h1 className="font-display text-xl font-bold text-white">Forgot Password</h1>
            <p className="text-white/70 text-sm mt-1">We'll send you a reset link</p>
          </div>

          <div className="px-8 py-6">
            {sent ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="font-display text-lg font-bold text-foreground mb-2">Check Your Email</h2>
                <p className="text-sm text-muted-foreground mb-6">We've sent a password reset link to <strong>{email}</strong></p>
                <Link to="/customer/login" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                  <ArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className="form-input pl-10" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground hover:shadow-lg hover:scale-[1.01] transition-all duration-200 disabled:opacity-60">
                  {loading ? "Sending…" : "Send Reset Link"}
                </button>
                <p className="text-center">
                  <Link to="/customer/login" className="text-sm text-primary font-medium hover:underline inline-flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Back to Sign In
                  </Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
