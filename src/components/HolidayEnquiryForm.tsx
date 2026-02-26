import { useState } from "react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import { Send, CheckCircle } from "lucide-react";
import FlatpickrInput from "@/components/FlatpickrInput";

interface HolidayEnquiryFormProps {
  defaultDestination?: string;
}

const DESTINATIONS = [
  "Bali, Indonesia",
  "Dubai, UAE",
  "Santorini, Greece",
  "Maldives",
  "Thailand",
  "Singapore",
  "Paris, France",
  "London, UK",
  "New York, USA",
  "Tokyo, Japan",
  "Sydney, Australia",
  "Amsterdam, Netherlands",
];

export default function HolidayEnquiryForm({ defaultDestination = "" }: HolidayEnquiryFormProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    destination: defaultDestination,
    travel_date: "",
    num_travelers: "2",
    message: "",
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
    if (!form.destination) e.destination = "Please select a destination";
    if (!form.travel_date) e.travel_date = "Travel date is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await submit({ type: "holiday", ...form, num_travelers: parseInt(form.num_travelers) });
    if (ok) setSuccess(true);
  };

  if (success) {
    return (
      <div className="text-center py-10">
        <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
        <h3 className="font-display text-xl font-bold text-foreground mb-2">Enquiry Submitted!</h3>
        <p className="text-muted-foreground">Our travel experts will reach you within 24 hours.</p>
        <button onClick={() => setSuccess(false)} className="mt-4 text-sm text-primary underline">
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
          <input
            type="text"
            placeholder="John Doe"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={`form-input ${errors.name ? "border-destructive" : ""}`}
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email Address *</label>
          <input
            type="email"
            placeholder="john@example.com"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={`form-input ${errors.email ? "border-destructive" : ""}`}
          />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Phone Number *</label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className={`form-input ${errors.phone ? "border-destructive" : ""}`}
          />
          {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Destination *</label>
          <select
            value={form.destination}
            onChange={(e) => set("destination", e.target.value)}
            className={`form-input appearance-none ${errors.destination ? "border-destructive" : ""}`}
          >
            <option value="">Select destination</option>
            {DESTINATIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {errors.destination && <p className="text-destructive text-xs mt-1">{errors.destination}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Travel Date *</label>
          <FlatpickrInput
            value={form.travel_date}
            onChange={(val) => set("travel_date", val)}
            minDate="today"
            placeholder="Select travel date"
            hasError={!!errors.travel_date}
          />
          {errors.travel_date && <p className="text-destructive text-xs mt-1">{errors.travel_date}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Number of Travelers</label>
          <select
            value={form.num_travelers}
            onChange={(e) => set("num_travelers", e.target.value)}
            className="form-input appearance-none"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "Traveler" : "Travelers"}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">Special Requirements</label>
        <textarea
          rows={3}
          placeholder="Tell us about your dream holiday..."
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          className="form-input resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-xl font-display font-semibold bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.01] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70"
      >
        <Send className="w-4 h-4" />
        {loading ? "Submitting..." : "Send Holiday Enquiry"}
      </button>
    </form>
  );
}
