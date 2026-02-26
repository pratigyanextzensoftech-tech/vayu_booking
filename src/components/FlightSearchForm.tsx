import { useState } from "react";
import { Search, ArrowLeftRight, Users, ChevronDown } from "lucide-react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import FlatpickrInput from "@/components/FlatpickrInput";
import AirportAutocomplete from "@/components/AirportAutocomplete";

const CLASSES = ["Economy", "Premium Economy", "Business", "First Class"];

interface FlightSearchFormProps {
  compact?: boolean;
}

export default function FlightSearchForm({ compact = false }: FlightSearchFormProps) {
  const [tripType, setTripType] = useState<"one-way" | "round" | "multi-city">("round");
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

  // Multi-city legs
  const [multiLegs, setMultiLegs] = useState([
    { from: "", to: "", date: "" },
    { from: "", to: "", date: "" },
  ]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (tripType === "multi-city") {
      multiLegs.forEach((leg, i) => {
        if (!leg.from) e[`leg${i}from`] = "Required";
        if (!leg.to) e[`leg${i}to`] = "Required";
        if (!leg.date) e[`leg${i}date`] = "Required";
      });
    } else {
      if (!from) e.from = "Please select departure city";
      if (!to) e.to = "Please select destination city";
      if (from === to && from) e.to = "Origin and destination must differ";
      if (!departure) e.departure = "Please select departure date";
      if (tripType === "round" && !returnDate) e.returnDate = "Please select return date";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (tripType === "multi-city") {
      await submit({
        type: "flight",
        name: "Website Visitor",
        email: "pending@vayutravels.in",
        trip_type: "multi-city",
        from_city: multiLegs[0].from,
        to_city: multiLegs[multiLegs.length - 1].to,
        departure_date: multiLegs[0].date,
        return_date: null,
        adults,
        children,
        infants,
        cabin_class: cabinClass,
        message: multiLegs.map((l, i) => `Leg ${i + 1}: ${l.from} → ${l.to} on ${l.date}`).join(" | "),
      });
    } else {
      await submit({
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
    }
  };

  const swapCities = () => {
    const tmp = from;
    setFrom(to);
    setTo(tmp);
  };

  const totalPassengers = adults + children + infants;

  const returnMinDate = departure
    ? (() => { const d = new Date(departure); d.setDate(d.getDate() + 1); return d; })()
    : "today";

  const addLeg = () => {
    if (multiLegs.length < 5) {
      setMultiLegs([...multiLegs, { from: "", to: "", date: "" }]);
    }
  };

  const removeLeg = (idx: number) => {
    if (multiLegs.length > 2) {
      setMultiLegs(multiLegs.filter((_, i) => i !== idx));
    }
  };

  const updateLeg = (idx: number, field: "from" | "to" | "date", value: string) => {
    setMultiLegs(multiLegs.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Trip type toggle */}
      <div className="flex items-center gap-0 mb-5 border border-border rounded-full p-1 w-fit bg-muted/40 backdrop-blur-sm">
        {(["one-way", "round", "multi-city"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTripType(t)}
            className={`relative px-5 py-2 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 ${
              tripType === t
                ? "bg-primary text-primary-foreground shadow-md scale-[1.02]"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            }`}
          >
            {t === "one-way" ? "One Way" : t === "round" ? "Round Trip" : "Multi City"}
          </button>
        ))}
      </div>

      {tripType === "multi-city" ? (
        /* Multi-city legs */
        <div className="space-y-3">
          {multiLegs.map((leg, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">From</label>
                <AirportAutocomplete
                  value={leg.from}
                  onChange={(val) => updateLeg(i, "from", val)}
                  placeholder="Departure city"
                  icon="departure"
                  hasError={!!errors[`leg${i}from`]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">To</label>
                <AirportAutocomplete
                  value={leg.to}
                  onChange={(val) => updateLeg(i, "to", val)}
                  placeholder="Arrival city"
                  icon="arrival"
                  hasError={!!errors[`leg${i}to`]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Date</label>
                <FlatpickrInput
                  value={leg.date}
                  onChange={(val) => updateLeg(i, "date", val)}
                  minDate="today"
                  placeholder="Travel date"
                  hasError={!!errors[`leg${i}date`]}
                />
              </div>
              <div className="pb-1">
                {multiLegs.length > 2 && (
                  <button type="button" onClick={() => removeLeg(i)} className="text-destructive text-xs font-medium hover:underline">
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
          {multiLegs.length < 5 && (
            <button type="button" onClick={addLeg} className="text-primary text-sm font-semibold hover:underline">
              + Add another flight
            </button>
          )}
        </div>
      ) : (
        /* One-way / Round trip */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">From</label>
            <AirportAutocomplete
              value={from}
              onChange={(val) => setFrom(val)}
              placeholder="Departure city or airport"
              icon="departure"
              hasError={!!errors.from}
            />
            {errors.from && <p className="text-destructive text-xs mt-1">{errors.from}</p>}
          </div>

          <div className="relative">
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">To</label>
            <button
              type="button"
              onClick={swapCities}
              className="absolute -left-4 top-[2.1rem] z-20 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:scale-110 transition-transform hidden md:flex"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>
            <AirportAutocomplete
              value={to}
              onChange={(val) => setTo(val)}
              placeholder="Arrival city or airport"
              icon="arrival"
              hasError={!!errors.to}
            />
            {errors.to && <p className="text-destructive text-xs mt-1">{errors.to}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
              {tripType === "round" ? "Departure" : "Date"}
            </label>
            <FlatpickrInput
              value={departure}
              onChange={(val) => {
                setDeparture(val);
                if (returnDate && val && returnDate <= val) setReturnDate("");
              }}
              minDate="today"
              placeholder="Departure date"
              hasError={!!errors.departure}
            />
            {errors.departure && <p className="text-destructive text-xs mt-1">{errors.departure}</p>}
          </div>

          {tripType === "round" && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Return</label>
              <FlatpickrInput
                key={departure}
                value={returnDate}
                onChange={setReturnDate}
                minDate={returnMinDate}
                placeholder="Return date"
                hasError={!!errors.returnDate}
              />
              {errors.returnDate && <p className="text-destructive text-xs mt-1">{errors.returnDate}</p>}
            </div>
          )}
        </div>
      )}

      {/* Row 2: Passengers + Class + Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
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
