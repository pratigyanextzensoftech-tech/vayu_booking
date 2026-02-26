import { useState } from "react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import { Send, CheckCircle } from "lucide-react";

const SUBJECTS = [
  "Flight Booking", "Holiday Package", "Visa Assistance",
  "Hotel Booking", "Travel Insurance", "Group Travel", "Other",
];

export default function ContactForm() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", subject: "", message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const { submit, loading } = useEnquirySubmit();

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Valid email required";
    if (!form.phone.match(/^[0-9+\-\s]{8,15}$/)) e.phone = "Valid phone required";
    if (!form.subject) e.subject = "Please select a subject";
    if (!form.message.trim() || form.message.length < 10) e.message = "Message must be at least 10 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await submit({ type: "contact", ...form });
    if (ok) setSuccess(true);
  };

  if (success) {
    return (
      <div className="text-center py-10">
        <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">Message Sent!</h3>
        <p className="text-muted-foreground">We'll get back to you within 24 hours.</p>
        <button onClick={() => setSuccess(false)} className="mt-4 text-sm text-primary underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
          <input type="text" placeholder="John Doe" value={form.name} onChange={(e) => set("name", e.target.value)}
            className={`form-input h-[60px] ${errors.name ? "border-destructive" : ""}`} />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email Address *</label>
          <input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => set("email", e.target.value)}
            className={`form-input h-[60px] ${errors.email ? "border-destructive" : ""}`} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number *</label>
          <input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set("phone", e.target.value)}
            className={`form-input h-[60px] ${errors.phone ? "border-destructive" : ""}`} />
          {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Subject *</label>
          <select value={form.subject} onChange={(e) => set("subject", e.target.value)}
            className={`form-input appearance-none h-[60px] ${errors.subject ? "border-destructive" : ""}`}>
            <option value="">Select subject</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.subject && <p className="text-destructive text-xs mt-1">{errors.subject}</p>}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Your Message *</label>
        <textarea rows={5} placeholder="How can we help you?" value={form.message} onChange={(e) => set("message", e.target.value)}
          className={`form-input resize-none ${errors.message ? "border-destructive" : ""}`} />
        {errors.message && <p className="text-destructive text-xs mt-1">{errors.message}</p>}
      </div>
      <button type="submit" disabled={loading}
        className="w-full py-3.5 rounded-xl font-display font-semibold bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.01] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70">
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
