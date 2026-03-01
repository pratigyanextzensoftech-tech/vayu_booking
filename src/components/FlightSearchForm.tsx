import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowLeftRight, Users, ChevronDown, Plane, Hotel, User, Mail, Phone, Armchair } from "lucide-react";
import { useEnquirySubmit } from "@/hooks/useEnquiry";
import FlatpickrInput from "@/components/FlatpickrInput";
import AirportAutocomplete, { type Airport } from "@/components/AirportAutocomplete";
import PhoneInput from "@/components/PhoneInput";
import Swal from "sweetalert2";

const CABIN_OPTIONS = [
  { value: "Economy", label: "Economy", desc: "Budget friendly" },
  { value: "Premium Economy", label: "Premium Economy", desc: "Extra legroom" },
  { value: "Business", label: "Business", desc: "Lounge access" },
  { value: "First Class", label: "First Class", desc: "Luxury experience" },
];

interface FlightSearchFormProps {
  compact?: boolean;
}

function CabinClassDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:border-primary/50 transition-all text-sm font-medium text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
      >
        <Armchair className="w-4 h-4 text-primary" />
        <span>{value}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 bg-card border border-border rounded-xl shadow-xl z-[70] w-[220px] py-1 animate-fade-in">
          {CABIN_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 hover:bg-muted/60 transition-colors ${value === opt.value ? "bg-primary/5" : ""}`}
            >
              <p className={`text-sm font-medium ${value === opt.value ? "text-primary" : "text-foreground"}`}>{opt.label}</p>
              <p className="text-xs text-muted-foreground">{opt.desc}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FlightSearchForm({ compact = false }: FlightSearchFormProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"flights" | "hotels">("flights");
  const [tripType, setTripType] = useState<"one-way" | "round" | "multi-city">("round");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [fromIata, setFromIata] = useState("");
  const [toIata, setToIata] = useState("");
  const [departure, setDeparture] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState("Economy");
  const [showPassengers, setShowPassengers] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { submit, loading } = useEnquirySubmit();

  // Contact fields (shared between tabs)
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [phoneValid, setPhoneValid] = useState(false);
  // Hotel state
  const [hotelCity, setHotelCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hotelAdults, setHotelAdults] = useState(1);
  const [hotelChildren, setHotelChildren] = useState(0);
  const [hotelInfants, setHotelInfants] = useState(0);
  const [hotelRooms, setHotelRooms] = useState(1);
  const [showHotelGuests, setShowHotelGuests] = useState(false);

  // Multi-city legs
  const [multiLegs, setMultiLegs] = useState([
    { from: "", to: "", date: "" },
    { from: "", to: "", date: "" },
  ]);

  const validateContact = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!contactName.trim() || contactName.trim().length < 3) e.contactName = "Name must be at least 3 characters";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactEmail.trim() || !emailRegex.test(contactEmail.trim())) e.contactEmail = "Please enter a valid email address";
    if (!contactPhone.trim()) e.contactPhone = "Phone number is required";
    else if (!phoneValid) e.contactPhone = "Please enter a valid phone number";
    return e;
  };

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
      if (tripType === "round") {
        if (!dateRange || !dateRange.includes(" to ")) e.dateRange = "Please select departure and return dates";
      } else {
        if (!departure) e.departure = "Please select departure date";
      }
    }
    const contactErrors = validateContact();
    Object.assign(e, contactErrors);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const firstError = Object.values(e)[0];
      Swal.fire({ title: "Missing Information", text: firstError, icon: "error", confirmButtonColor: "hsl(var(--primary))" });
      return false;
    }
    return true;
  };

  const showSuccess = () => {
    Swal.fire({ title: "Details Submitted Successfully", icon: "success", timer: 2000, showConfirmButton: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    let depDate = departure;
    let retDate: string | null = null;
    let fromCity = from;
    let toCity = to;
    let fromIataCode = fromIata;
    let toIataCode = toIata;

    if (tripType === "multi-city") {
      fromCity = multiLegs[0].from;
      toCity = multiLegs[multiLegs.length - 1].to;
      depDate = multiLegs[0].date;
    } else if (tripType === "round" && dateRange.includes(" to ")) {
      const [start, end] = dateRange.split(" to ");
      depDate = start;
      retDate = end;
    }

    // Store search data for loader & results pages
    const searchPayload = {
      from_city: fromCity,
      to_city: toCity,
      from_iata: fromIataCode,
      to_iata: toIataCode,
      departure_date: depDate,
      return_date: retDate,
      adults,
      children,
      infants,
      passengers: adults + children + infants,
      cabin_class: cabinClass,
      trip_type: tripType,
      contact_name: contactName.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone,
    };
    sessionStorage.setItem("flight_search", JSON.stringify(searchPayload));

    // Submit enquiry in background (don't await)
    const enquiryData: any = {
      type: "flight",
      name: contactName.trim(),
      email: contactEmail.trim(),
      phone: contactPhone,
      trip_type: tripType,
      from_city: fromCity,
      to_city: toCity,
      departure_date: depDate,
      return_date: retDate,
      adults,
      children,
      infants,
      cabin_class: cabinClass,
    };
    if (tripType === "multi-city") {
      enquiryData.message = multiLegs.map((l, i) => `Leg ${i + 1}: ${l.from} → ${l.to} on ${l.date}`).join(" | ");
    }
    submit(enquiryData);

    // Navigate to loading page
    navigate("/flight-search-loading");
  };

  const swapCities = () => {
    const tmpVal = from;
    const tmpIata = fromIata;
    setFrom(to);
    setFromIata(toIata);
    setTo(tmpVal);
    setToIata(tmpIata);
  };

  const totalPassengers = adults + children + infants;

  const returnMinDate = departure
    ? (() => {
        const d = new Date(departure);
        d.setDate(d.getDate() + 1);
        return d;
      })()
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
    setMultiLegs(multiLegs.map((l, i) => (i === idx ? { ...l, [field]: value } : l)));
  };

  return (
    <div className="w-full">
      {/* Flights / Hotels tabs */}
      <div className="flex items-stretch mb-0">
        <button
          type="button"
          onClick={() => setActiveTab("flights")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-xl transition-colors ${
            activeTab === "flights"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
          }`}
        >
          <Plane className="w-4 h-4" />
          Flights
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("hotels")}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-xl transition-colors ${
            activeTab === "hotels"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
          }`}
        >
          <Hotel className="w-4 h-4" />
          Hotels
        </button>
      </div>

      {activeTab === "flights" ? (
        <form onSubmit={handleSubmit} className="w-full bg-white p-4">
          {/* Trip type radio + cabin class row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-4">
              {(["round", "one-way"] as const).map((t) => (
                <label
                  key={t}
                  className="flex items-center gap-1.5 cursor-pointer group"
                  onClick={() => setTripType(t)}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                      tripType === t ? "border-primary" : "border-muted-foreground/40 group-hover:border-primary/60"
                    }`}
                  >
                    {tripType === t && <span className="w-2 h-2 rounded-full bg-primary" />}
                  </span>
                  <span
                    className={`text-sm font-medium ${tripType === t ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {t === "one-way" ? "One-Way" : "Round-Trip"}
                  </span>
                </label>
              ))}
              <button
                type="button"
                onClick={() => setTripType("multi-city")}
                className={`text-sm font-medium transition-colors ${
                  tripType === "multi-city"
                    ? "text-primary underline"
                    : "text-primary/70 hover:text-primary hover:underline"
                }`}
              >
                Multi-City Flights
              </button>
            </div>
            <CabinClassDropdown value={cabinClass} onChange={setCabinClass} />
          </div>

          {tripType === "multi-city" ? (
            <div className="space-y-3">
              {multiLegs.map((leg, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      From
                    </label>
                    <AirportAutocomplete
                      value={leg.from}
                      onChange={(val) => updateLeg(i, "from", val)}
                      placeholder="Departure city"
                      icon="departure"
                      hasError={!!errors[`leg${i}from`]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      To
                    </label>
                    <AirportAutocomplete
                      value={leg.to}
                      onChange={(val) => updateLeg(i, "to", val)}
                      placeholder="Arrival city"
                      icon="arrival"
                      hasError={!!errors[`leg${i}to`]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">
                      Date
                    </label>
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
                      <button
                        type="button"
                        onClick={() => removeLeg(i)}
                        className="text-destructive text-xs font-medium hover:underline"
                      >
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
            <>
            <div className="flex flex-col md:flex-row items-stretch border border-border rounded-lg divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="relative flex flex-col md:flex-row flex-[2] divide-y md:divide-y-0 md:divide-x divide-border">
                <div className="relative flex-1 min-w-0">
                  <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">
                    Depart from*
                  </label>
                  <div className="pt-5 pb-1 px-0">
                    <AirportAutocomplete
                      value={from}
                      onChange={(val, airport) => {
                        setFrom(val);
                        setFromIata(airport?.iata_code || "");
                      }}
                      placeholder="Departure city or airport"
                      icon="departure"
                      hasError={!!errors.from}
                      compact
                      excludeIata={toIata}
                    />
                  </div>
                  {errors.from && <p className="text-destructive text-xs px-3 pb-1">{errors.from}</p>}
                </div>

                <button
                  type="button"
                  onClick={swapCities}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white border border-border text-muted-foreground items-center justify-center hover:bg-primary hover:text-primary-foreground hover:scale-110 transition-all hidden md:flex shadow-sm"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>

                <div className="relative flex-1 min-w-0">
                  <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Arrive at*</label>
                  <div className="pt-5 pb-1 px-0">
                    <AirportAutocomplete
                      value={to}
                      onChange={(val, airport) => {
                        setTo(val);
                        setToIata(airport?.iata_code || "");
                      }}
                      placeholder="Arrival city or airport"
                      icon="arrival"
                      hasError={!!errors.to}
                      compact
                      excludeIata={fromIata}
                    />
                  </div>
                  {errors.to && <p className="text-destructive text-xs px-3 pb-1">{errors.to}</p>}
                </div>
              </div>

              <div className="relative flex-1 min-w-0">
                <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">
                  {tripType === "round" ? "Departure – Return*" : "Departure Date*"}
                </label>
                <div className="pt-5 pb-1 px-3">
                  {tripType === "round" ? (
                    <FlatpickrInput
                      key="range"
                      value={dateRange}
                      onChange={setDateRange}
                      minDate="today"
                      mode="range"
                      placeholder="Select dates"
                      hasError={!!errors.dateRange}
                      compact
                    />
                  ) : (
                    <FlatpickrInput
                      key="single"
                      value={departure}
                      onChange={setDeparture}
                      minDate="today"
                      mode="single"
                      placeholder="Select date"
                      hasError={!!errors.departure}
                      compact
                    />
                  )}
                </div>
                {errors.dateRange && <p className="text-destructive text-xs px-3 pb-1">{errors.dateRange}</p>}
                {errors.departure && <p className="text-destructive text-xs px-3 pb-1">{errors.departure}</p>}
              </div>

              <div className="relative flex-shrink-0 w-full md:w-[140px]">
                <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Passengers</label>
                <button
                  type="button"
                  onClick={() => setShowPassengers(!showPassengers)}
                  className="w-full pt-5 pb-2 px-3 text-left text-sm text-foreground flex items-center justify-between bg-transparent hover:bg-muted/30 transition-colors"
                >
                  <span>
                    {totalPassengers} Passenger{totalPassengers !== 1 ? "s" : ""}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${showPassengers ? "rotate-180" : ""}`}
                  />
                </button>
                {/* Desktop/Tablet: absolute dropdown inside container */}
                {showPassengers && (
                  <div className="hidden md:block absolute top-full right-0 mt-1 bg-white border border-border rounded-xl shadow-lg p-4 z-[60] w-[280px]">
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
                          <button type="button" onClick={() => set(Math.max(min, val - 1))} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40" disabled={val <= min}>−</button>
                          <span className="w-5 text-center text-sm font-semibold">{val}</span>
                          <button type="button" onClick={() => set(val + 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors">+</button>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={() => setShowPassengers(false)} className="mt-3 w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Done</button>
                  </div>
                )}
              </div>

            </div>

            {/* Mobile: dropdown rendered outside the input row */}
            {showPassengers && (
              <div className="md:hidden relative z-[60] mt-2">
                <div className="bg-white border border-border rounded-xl shadow-lg p-4 w-full">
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
                        <button type="button" onClick={() => set(Math.max(min, val - 1))} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40" disabled={val <= min}>−</button>
                        <span className="w-5 text-center text-sm font-semibold">{val}</span>
                        <button type="button" onClick={() => set(val + 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors">+</button>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => setShowPassengers(false)} className="mt-3 w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Done</button>
                </div>
              </div>
            )}
            </>
          )}
          {/* Contact Fields + Search */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 mt-4 items-stretch">
            <div className={`relative flex items-center gap-2 border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactName ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <User className="w-4 h-4 text-primary shrink-0" />
              <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Enter your full name" className="w-full h-full bg-transparent text-sm text-foreground focus:outline-none py-4" />
            </div>
            <div className={`relative flex items-center gap-2 border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactEmail ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Enter your email address" className="w-full h-full bg-transparent text-sm text-foreground focus:outline-none py-4" />
            </div>
            <div className={`relative flex items-center border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactPhone ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <PhoneInput value={contactPhone} onChange={setContactPhone} onValidityChange={setPhoneValid} hasError={!!errors.contactPhone} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="self-stretch min-h-[60px] px-8 font-semibold text-sm bg-cta-gradient text-cta-foreground rounded-xl hover:opacity-90 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              {loading ? "Submitting..." : "Search Flights"}
            </button>
          </div>
        </form>
      ) : (
        /* Hotel Search Form */
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const errs: Record<string, string> = {};
            if (!hotelCity) errs.hotelCity = "Required";
            if (!checkIn) errs.checkIn = "Required";
            if (!checkOut) errs.checkOut = "Required";
            const contactErrors = validateContact();
            Object.assign(errs, contactErrors);
            setErrors(errs);
            if (Object.keys(errs).length > 0) {
              Swal.fire({ title: "Missing Information", text: Object.values(errs)[0], icon: "error", confirmButtonColor: "hsl(var(--primary))" });
              return;
            }
            await submit({
              type: "hotel",
              name: contactName.trim(),
              email: contactEmail.trim(),
              phone: contactPhone,
              destination: hotelCity,
              check_in: checkIn,
              check_out: checkOut,
              guests: hotelAdults + hotelChildren + hotelInfants,
              message: `Rooms: ${hotelRooms}, Adults: ${hotelAdults}, Children: ${hotelChildren}, Infants: ${hotelInfants}`,
            });
            showSuccess();
          }}
          className="w-full bg-white p-4"
        >
          <div className="flex flex-col md:flex-row items-stretch border border-border rounded-lg divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="relative flex-1 min-w-0">
              <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">
                City / Destination*
              </label>
              <div className="pt-5 pb-1 px-0">
                <AirportAutocomplete
                  value={hotelCity}
                  onChange={(val) => setHotelCity(val)}
                  placeholder="Where are you going?"
                  icon="arrival"
                  hasError={!!errors.hotelCity}
                  compact
                />
              </div>
              {errors.hotelCity && <p className="text-destructive text-xs px-3 pb-1">{errors.hotelCity}</p>}
            </div>

            <div className="relative flex-1 min-w-0">
              <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Check-in*</label>
              <div className="pt-5 pb-1 px-3">
                <FlatpickrInput
                  value={checkIn}
                  onChange={(val) => {
                    setCheckIn(val);
                    if (checkOut && val && checkOut <= val) setCheckOut("");
                  }}
                  minDate="today"
                  placeholder="Select date"
                  hasError={!!errors.checkIn}
                  compact
                />
              </div>
              {errors.checkIn && <p className="text-destructive text-xs px-3 pb-1">{errors.checkIn}</p>}
            </div>

            <div className="relative flex-1 min-w-0">
              <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Check-out*</label>
              <div className="pt-5 pb-1 px-3">
                <FlatpickrInput
                  value={checkOut}
                  onChange={setCheckOut}
                  minDate={
                    checkIn
                      ? (() => {
                          const d = new Date(checkIn);
                          d.setDate(d.getDate() + 1);
                          return d;
                        })()
                      : "today"
                  }
                  placeholder="Select date"
                  hasError={!!errors.checkOut}
                  compact
                />
              </div>
              {errors.checkOut && <p className="text-destructive text-xs px-3 pb-1">{errors.checkOut}</p>}
            </div>

            <div className="relative flex-shrink-0 w-full md:w-[120px]">
              <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Rooms</label>
              <select
                value={hotelRooms}
                onChange={(e) => setHotelRooms(Number(e.target.value))}
                className="w-full pt-6 pb-2 px-3 text-sm bg-transparent border-0 focus:outline-none focus:ring-0 text-foreground"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} Room{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-shrink-0 w-full md:w-[140px]">
              <label className="absolute top-1.5 left-3 text-[11px] font-medium text-primary z-10">Guests</label>
              <button
                type="button"
                onClick={() => setShowHotelGuests(!showHotelGuests)}
                className="w-full pt-5 pb-2 px-3 text-left text-sm text-foreground flex items-center justify-between bg-transparent hover:bg-muted/30 transition-colors"
              >
                <span>
                  {hotelAdults + hotelChildren + hotelInfants} Guest{(hotelAdults + hotelChildren + hotelInfants) !== 1 ? "s" : ""}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${showHotelGuests ? "rotate-180" : ""}`} />
              </button>
              {showHotelGuests && (
                <div className="hidden md:block absolute top-full right-0 mt-1 bg-white border border-border rounded-xl shadow-lg p-4 z-[60] w-[280px]">
                  {[
                    { label: "Adults", sub: "12+ years", val: hotelAdults, set: setHotelAdults, min: 1 },
                    { label: "Children", sub: "2–11 years", val: hotelChildren, set: setHotelChildren, min: 0 },
                    { label: "Infants", sub: "Under 2", val: hotelInfants, set: setHotelInfants, min: 0 },
                  ].map(({ label, sub, val, set, min }) => (
                    <div key={label} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm font-medium text-foreground">{label}</p>
                        <p className="text-xs text-muted-foreground">{sub}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => set(Math.max(min, val - 1))} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40" disabled={val <= min}>−</button>
                        <span className="w-5 text-center text-sm font-semibold">{val}</span>
                        <button type="button" onClick={() => set(val + 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors">+</button>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => setShowHotelGuests(false)} className="mt-3 w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Done</button>
                </div>
              )}
            </div>

          </div>

          {/* Mobile: hotel guests dropdown rendered outside the input row */}
          {showHotelGuests && (
            <div className="md:hidden relative z-[60] mt-2">
              <div className="bg-white border border-border rounded-xl shadow-lg p-4 w-full">
                {[
                  { label: "Adults", sub: "12+ years", val: hotelAdults, set: setHotelAdults, min: 1 },
                  { label: "Children", sub: "2–11 years", val: hotelChildren, set: setHotelChildren, min: 0 },
                  { label: "Infants", sub: "Under 2", val: hotelInfants, set: setHotelInfants, min: 0 },
                ].map(({ label, sub, val, set, min }) => (
                  <div key={label} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{label}</p>
                      <p className="text-xs text-muted-foreground">{sub}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => set(Math.max(min, val - 1))} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors disabled:opacity-40" disabled={val <= min}>−</button>
                      <span className="w-5 text-center text-sm font-semibold">{val}</span>
                      <button type="button" onClick={() => set(val + 1)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors">+</button>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setShowHotelGuests(false)} className="mt-3 w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Done</button>
              </div>
            </div>
          )}

          {/* Contact Fields + Search */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 mt-4 items-stretch">
            <div className={`relative flex items-center gap-2 border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactName ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <User className="w-4 h-4 text-primary shrink-0" />
              <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Enter your full name" className="w-full h-full bg-transparent text-sm text-foreground focus:outline-none py-4" />
            </div>
            <div className={`relative flex items-center gap-2 border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactEmail ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Enter your email address" className="w-full h-full bg-transparent text-sm text-foreground focus:outline-none py-4" />
            </div>
            <div className={`relative flex items-center border rounded-xl px-3 bg-white transition-all min-h-[60px] ${errors.contactPhone ? "border-destructive" : "border-border hover:border-primary/50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30"}`}>
              <PhoneInput value={contactPhone} onChange={setContactPhone} onValidityChange={setPhoneValid} hasError={!!errors.contactPhone} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="self-stretch min-h-[60px] px-8 font-semibold text-sm bg-cta-gradient text-cta-foreground rounded-xl hover:opacity-90 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              {loading ? "Submitting..." : "Search Hotels"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
