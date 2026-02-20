import { useState } from "react";
import Layout from "@/components/Layout";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import { Hotel, Star, Send, CheckCircle } from "lucide-react";
import FlatpickrInput from "@/components/FlatpickrInput";

const CITIES = [
  "Delhi", "Mumbai", "Bangalore", "Chennai", "Hyderabad", "Kolkata",
  "Dubai", "Singapore", "Bangkok", "Bali", "Maldives", "Paris",
  "London", "New York", "Tokyo", "Sydney",
];

const featuredHotels = [
  { name: "The Grand Palazzo", city: "Dubai", stars: 5, price: "₹18,000/night", tag: "Luxury" },
  { name: "Sunset Villas Resort", city: "Bali", stars: 5, price: "₹12,000/night", tag: "Resort" },
  { name: "City Center Suites", city: "Singapore", stars: 4, price: "₹8,500/night", tag: "Business" },
  { name: "Santorini Cliffside Hotel", city: "Santorini", stars: 5, price: "₹22,000/night", tag: "Boutique" },
  { name: "Marina Bay Luxury", city: "Singapore", stars: 5, price: "₹16,000/night", tag: "Luxury" },
  { name: "Bangkok Heritage Inn", city: "Bangkok", stars: 4, price: "₹4,500/night", tag: "Heritage" },
];

export default function HotelsPage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    city: "", check_in: "", check_out: "", guests: "2", message: "",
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
    if (!form.city) e.city = "Please select a city";
    if (!form.check_in) e.check_in = "Check-in date required";
    if (!form.check_out) e.check_out = "Check-out date required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await submit({
      type: "hotel",
      name: form.name,
      email: form.email,
      phone: form.phone,
      city: form.city,
      check_in: form.check_in,
      check_out: form.check_out,
      guests: parseInt(form.guests),
      message: form.message,
    });
    if (ok) setSuccess(true);
  };

  return (
    <Layout
      title="Hotel Booking | Vayu Travels"
      description="Book hotels worldwide at best prices. Luxury resorts, boutique hotels, budget stays. Best rates guaranteed."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <div className="badge-teal mx-auto mb-3 w-fit">
            <Hotel className="w-3.5 h-3.5" />
            Hotel Booking
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Book Your <span className="text-cta">Perfect Stay</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            From budget-friendly guesthouses to luxury five-star resorts worldwide.
          </p>
        </div>
      </section>

      {/* Hotel Search Form */}
      <section className="section-pad bg-background">
        <div className="container-site max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Hotel Enquiry</h2>
            <p className="text-muted-foreground">Tell us your requirements and we'll find the perfect hotel</p>
          </div>
          <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
            {success ? (
              <div className="text-center py-10">
                <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
                <h3 className="font-display text-xl font-bold text-foreground mb-2">Enquiry Submitted!</h3>
                <p className="text-muted-foreground">We'll send you hotel options within 2 hours.</p>
                <button onClick={() => setSuccess(false)} className="mt-4 text-sm text-primary underline">Search again</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
                    <input type="text" placeholder="John Doe" value={form.name} onChange={(e) => set("name", e.target.value)}
                      className={`form-input ${errors.name ? "border-destructive" : ""}`} />
                    {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
                    <input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => set("email", e.target.value)}
                      className={`form-input ${errors.email ? "border-destructive" : ""}`} />
                    {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Phone *</label>
                    <input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set("phone", e.target.value)}
                      className={`form-input ${errors.phone ? "border-destructive" : ""}`} />
                    {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">City / Destination *</label>
                    <select value={form.city} onChange={(e) => set("city", e.target.value)}
                      className={`form-input appearance-none ${errors.city ? "border-destructive" : ""}`}>
                      <option value="">Select city</option>
                      {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.city && <p className="text-destructive text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Check-in Date *</label>
                    <FlatpickrInput
                      value={form.check_in}
                      onChange={(val) => { set("check_in", val); if (form.check_out && form.check_out <= val) set("check_out", ""); }}
                      minDate="today"
                      placeholder="Check-in date"
                      hasError={!!errors.check_in}
                    />
                    {errors.check_in && <p className="text-destructive text-xs mt-1">{errors.check_in}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Check-out Date *</label>
                    <FlatpickrInput
                      key={form.check_in}
                      value={form.check_out}
                      onChange={(val) => set("check_out", val)}
                      minDate={form.check_in ? (() => { const d = new Date(form.check_in); d.setDate(d.getDate() + 1); return d; })() : "today"}
                      placeholder="Check-out date"
                      hasError={!!errors.check_out}
                    />
                    {errors.check_out && <p className="text-destructive text-xs mt-1">{errors.check_out}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Number of Guests</label>
                    <select value={form.guests} onChange={(e) => set("guests", e.target.value)} className="form-input appearance-none">
                      {[1,2,3,4,5,6].map((n) => <option key={n} value={n}>{n} Guest{n > 1 ? "s" : ""}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Special Requirements</label>
                  <textarea rows={3} placeholder="Hotel preferences, star rating, special needs..." value={form.message} onChange={(e) => set("message", e.target.value)}
                    className="form-input resize-none" />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3.5 rounded-xl font-display font-semibold bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.01] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70">
                  <Send className="w-4 h-4" />
                  {loading ? "Submitting..." : "Find Hotels"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Featured Hotels</h2>
            <p className="text-muted-foreground">Hand-picked properties our travelers love</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredHotels.map((hotel) => (
              <div key={hotel.name} className="bg-card rounded-xl p-5 border border-border card-lift">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{hotel.name}</h3>
                    <p className="text-sm text-muted-foreground">{hotel.city}</p>
                  </div>
                  <span className="px-2.5 py-1 bg-cta/10 text-cta text-xs font-semibold rounded-full">{hotel.tag}</span>
                </div>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: hotel.stars }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-cta fill-cta" />
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <p className="font-display font-bold text-primary">{hotel.price}</p>
                  <button
                    onClick={() => document.querySelector("form")?.scrollIntoView({ behavior: "smooth" })}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Enquire →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
