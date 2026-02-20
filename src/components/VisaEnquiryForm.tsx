import { useState } from "react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import { Send, CheckCircle } from "lucide-react";
import FlatpickrInput from "@/components/FlatpickrInput";

const COUNTRIES = [
  "United Arab Emirates", "United States", "United Kingdom", "France",
  "Germany", "Japan", "Australia", "Canada", "Singapore", "Malaysia",
  "Thailand", "Indonesia", "Schengen Zone", "China", "South Korea",
];

const NATIONALITIES = [
  "Indian", "Pakistani", "Bangladeshi", "Nepali", "Sri Lankan",
  "British", "American", "Canadian", "Australian", "German",
];

export default function VisaEnquiryForm() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    nationality: "", destination: "",
    travel_date: "", message: "",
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
    if (!form.nationality) e.nationality = "Please select nationality";
    if (!form.destination) e.destination = "Please select destination country";
    if (!form.travel_date) e.travel_date = "Travel date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await submit({ type: "visa", ...form });
    if (ok) setSuccess(true);
  };

  if (success) {
    return (
      <div className="text-center py-10">
        <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">Visa Enquiry Submitted!</h3>
        <p className="text-muted-foreground">Our visa experts will reach you within 24 hours.</p>
        <button onClick={() => setSuccess(false)} className="mt-4 text-sm text-primary underline">Submit another</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
          <input type="text" placeholder="John Doe" value={form.name} onChange={(e) => set("name", e.target.value)}
            className={`form-input ${errors.name ? "border-destructive" : ""}`} />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email Address *</label>
          <input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => set("email", e.target.value)}
            className={`form-input ${errors.email ? "border-destructive" : ""}`} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number *</label>
          <input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set("phone", e.target.value)}
            className={`form-input ${errors.phone ? "border-destructive" : ""}`} />
          {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Nationality *</label>
          <select value={form.nationality} onChange={(e) => set("nationality", e.target.value)}
            className={`form-input appearance-none ${errors.nationality ? "border-destructive" : ""}`}>
            <option value="">Select nationality</option>
            {NATIONALITIES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {errors.nationality && <p className="text-destructive text-xs mt-1">{errors.nationality}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Destination Country *</label>
          <select value={form.destination} onChange={(e) => set("destination", e.target.value)}
            className={`form-input appearance-none ${errors.destination ? "border-destructive" : ""}`}>
            <option value="">Select country</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.destination && <p className="text-destructive text-xs mt-1">{errors.destination}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Planned Travel Date *</label>
          <FlatpickrInput
            value={form.travel_date}
            onChange={(val) => set("travel_date", val)}
            minDate="today"
            placeholder="Select travel date"
            hasError={!!errors.travel_date}
          />
          {errors.travel_date && <p className="text-destructive text-xs mt-1">{errors.travel_date}</p>}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Additional Message</label>
        <textarea rows={3} placeholder="Any special requirements or questions..." value={form.message} onChange={(e) => set("message", e.target.value)}
          className="form-input resize-none" />
      </div>
      <button type="submit" disabled={loading}
        className="w-full py-3.5 rounded-xl font-display font-semibold bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.01] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70">
        <Send className="w-4 h-4" />
        {loading ? "Submitting..." : "Send Visa Enquiry"}
      </button>
    </form>
  );
}
