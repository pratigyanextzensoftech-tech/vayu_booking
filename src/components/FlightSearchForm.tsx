import { useState } from "react";
import { Search, Plane, ArrowLeftRight, Calendar, Users, ChevronDown } from "lucide-react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import { Link } from "react-router-dom";

const CITIES = [
  "Delhi (DEL)", "Mumbai (BOM)", "Bangalore (BLR)", "Chennai (MAA)",
  "Hyderabad (HYD)", "Kolkata (CCU)", "Dubai (DXB)", "Singapore (SIN)",
  "London (LHR)", "New York (JFK)", "Bangkok (BKK)", "Paris (CDG)",
  "Sydney (SYD)", "Toronto (YYZ)", "Tokyo (NRT)", "Bali (DPS)",
];

const CLASSES = ["Economy", "Premium Economy", "Business", "First Class"];

interface FlightSearchFormProps {
  compact?: boolean;
}

export default function FlightSearchForm({ compact = false }: FlightSearchFormProps) {
  const [tripType, setTripType] = useState<"one-way" | "round">("round");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState("Economy");
  const [showPassengers, setShowPassengers] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { submit, loading } = useEnquirySubmit();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!from) e.from = "Please select departure city";
    if (!to) e.to = "Please select destination city";
    if (from === to && from) e.to = "Origin and destination must differ";
    if (!departure) e.departure = "Please select departure date";
    if (tripType === "round" && !returnDate) e.returnDate = "Please select return date";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const ok = await submit({
      type: "flight",
      name: "Website Visitor",
      email: "pending@vayutravels.in",
      trip_type: tripType,
      from_city: from,
      to_city: to,
      departure_date: departure,
      return_date: returnDate || null,
      adults,
      children,
      infants,
      cabin_class: cabinClass,
    });
  };

  const swapCities = () => {
    const tmp = from;
    setFrom(to);
    setTo(tmp);
  };

  const totalPassengers = adults + children + infants;

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Trip type toggle */}
      <div className="flex items-center gap-1 mb-4 bg-muted rounded-xl p-1 w-fit">
        {(["one-way", "round"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTripType(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              tripType === t
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "one-way" ? "One Way" : "Round Trip"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* From */}
        <div className="relative">
          <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">From</label>
          <div className="relative">
            <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground rotate-45" />
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={`form-input pl-10 appearance-none ${errors.from ? "border-destructive" : ""}`}
            >
              <option value="">Select city</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {errors.from && <p className="text-destructive text-xs mt-1">{errors.from}</p>}
        </div>

        {/* Swap + To */}
        <div className="relative">
          <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">To</label>
          <div className="relative">
            <button
              type="button"
              onClick={swapCities}
              className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:scale-110 transition-transform hidden md:flex"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>
            <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={`form-input pl-10 appearance-none ${errors.to ? "border-destructive" : ""}`}
            >
              <option value="">Select city</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {errors.to && <p className="text-destructive text-xs mt-1">{errors.to}</p>}
        </div>

        {/* Departure */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
            {tripType === "round" ? "Departure" : "Date"}
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="date"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className={`form-input pl-10 ${errors.departure ? "border-destructive" : ""}`}
            />
          </div>
          {errors.departure && <p className="text-destructive text-xs mt-1">{errors.departure}</p>}
        </div>

        {/* Return date / Passengers */}
        {tripType === "round" ? (
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Return</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                min={departure || new Date().toISOString().split("T")[0]}
                className={`form-input pl-10 ${errors.returnDate ? "border-destructive" : ""}`}
              />
            </div>
            {errors.returnDate && <p className="text-destructive text-xs mt-1">{errors.returnDate}</p>}
          </div>
        ) : null}
      </div>

      {/* Row 2: Passengers + Class + Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
        {/* Passengers */}
        <div className="relative">
          <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Passengers</label>
          <button
            type="button"
            onClick={() => setShowPassengers(!showPassengers)}
            className="form-input text-left flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              {totalPassengers} Traveller{totalPassengers !== 1 ? "s" : ""}
            </span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showPassengers ? "rotate-180" : ""}`} />
          </button>

          {showPassengers && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg p-4 z-20">
              {[
                { label: "Adults", sub: "12+ years", val: adults, set: setAdults, min: 1 },
                { label: "Children", sub: "2–11 years", val: children, set: setChildren, min: 0 },
                { label: "Infants", sub: "Under 2", val: infants, set: setInfants, min: 0 },
              ].map(({ label, sub, val, set, min }) => (
                <div key={label} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => set(Math.max(min, val - 1))}
                      className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40"
                      disabled={val <= min}
                    >−</button>
                    <span className="w-5 text-center text-sm font-semibold">{val}</span>
                    <button
                      type="button"
                      onClick={() => set(val + 1)}
                      className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors"
                    >+</button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setShowPassengers(false)}
                className="mt-3 w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Class */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Cabin Class</label>
          <select
            value={cabinClass}
            onChange={(e) => setCabinClass(e.target.value)}
            className="form-input appearance-none"
          >
            {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-display font-semibold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <Search className="w-4 h-4" />
            {loading ? "Submitting..." : "Search Flights"}
          </button>
        </div>
      </div>
    </form>
  );
}
