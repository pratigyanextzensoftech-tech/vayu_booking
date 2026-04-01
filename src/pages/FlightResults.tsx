import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Plane, Clock, ArrowRight, Filter, ChevronDown, ChevronUp, Luggage, Shield, Loader2, SlidersHorizontal, X, Phone, Headset, ArrowRightCircle, Flame, Zap, Star, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useSettings } from "@/hooks/useSettings";

interface Flight {
  id: string;
  airline: string;
  airline_code: string;
  airline_type: string;
  flight_number: string;
  departure_time: string;
  arrival_time: string;
  next_day_arrival?: boolean;
  duration: string;
  duration_minutes: number;
  stops: number;
  stop_airport: string | null;
  stop_city: string | null;
  layover_duration: string | null;
  price: number;
  refundable: boolean;
  cabin_baggage: string;
  checkin_baggage: string;
  aircraft: string;
  seats_left: number | null;
  tags: string[];
}

interface SearchData {
  from_city: string;
  to_city: string;
  from_iata: string;
  to_iata: string;
  departure_date: string;
  return_date?: string;
  adults: number;
  children: number;
  infants: number;
  passengers: number;
  cabin_class: string;
  trip_type: string;
}

type SortOption = "best" | "price" | "duration" | "departure";

const AIRLINE_COLORS: Record<string, string> = {
  "6E": "hsl(220, 80%, 45%)",
  AI: "hsl(15, 85%, 55%)",
  SG: "hsl(35, 90%, 50%)",
  UK: "hsl(340, 70%, 50%)",
  EK: "hsl(0, 70%, 50%)",
  SQ: "hsl(213, 70%, 47%)",
  QR: "hsl(310, 40%, 40%)",
  TK: "hsl(0, 80%, 50%)",
  LH: "hsl(40, 85%, 50%)",
  BA: "hsl(213, 70%, 40%)",
  QF: "hsl(0, 70%, 50%)",
  AA: "hsl(213, 60%, 45%)",
  UA: "hsl(213, 80%, 50%)",
  DL: "hsl(213, 70%, 35%)",
  AC: "hsl(0, 75%, 48%)",
  KL: "hsl(200, 85%, 45%)",
  AF: "hsl(220, 70%, 50%)",
  JL: "hsl(0, 80%, 45%)",
  NH: "hsl(220, 80%, 50%)",
  CX: "hsl(160, 50%, 40%)",
  TG: "hsl(280, 60%, 50%)",
  MH: "hsl(210, 70%, 45%)",
  KE: "hsl(210, 60%, 50%)",
  LX: "hsl(0, 80%, 48%)",
  G9: "hsl(200, 60%, 50%)",
  FZ: "hsl(25, 90%, 50%)",
  AK: "hsl(0, 80%, 50%)",
  G8: "hsl(200, 70%, 50%)",
  QP: "hsl(30, 90%, 55%)",
};

function getAirlineColor(code: string): string {
  return AIRLINE_COLORS[code] || `hsl(${(code.charCodeAt(0) * 37 + (code.charCodeAt(1) || 0) * 53) % 360}, 60%, 45%)`;
}

function parseDurationMinutes(dur: string): number {
  const match = dur.match(/(\d+)h\s*(\d+)?m?/i);
  if (!match) return 999;
  return parseInt(match[1]) * 60 + (parseInt(match[2]) || 0);
}

function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

// Cache for flight results
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
function getCacheKey(data: SearchData): string {
  return `fc_${data.from_iata}_${data.to_iata}_${data.departure_date}_${data.cabin_class}_${data.passengers}`;
}
function getCachedFlights(key: string): Flight[] | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { flights, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) {
      sessionStorage.removeItem(key);
      return null;
    }
    return flights;
  } catch { return null; }
}
function setCachedFlights(key: string, flights: Flight[]) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ flights, ts: Date.now() }));
  } catch { /* ignore quota errors */ }
}

const TAG_CONFIG: Record<string, { icon: typeof Star; color: string; bg: string }> = {
  Cheapest: { icon: Flame, color: "text-green-700", bg: "bg-green-50 border-green-200" },
  Fastest: { icon: Zap, color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  Best: { icon: Star, color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
};

export default function FlightResults() {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchData, setSearchData] = useState<SearchData | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("best");
  const [showFilters, setShowFilters] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  // Filters
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [maxPrice, setMaxPrice] = useState(200000);
  const [stopsFilter, setStopsFilter] = useState<number[]>([]);
  const [airlinesFilter, setAirlinesFilter] = useState<string[]>([]);
  const [departureTimeFilter, setDepartureTimeFilter] = useState<string[]>([]);

  const updatePriceBounds = useCallback((flightData: Flight[]) => {
    if (flightData.length > 0) {
      const prices = flightData.map(f => f.price);
      const mp = Math.max(...prices);
      setMaxPrice(mp);
      setPriceRange([0, mp]);
    }
  }, []);

  const generateFallbackFlights = useCallback((data: SearchData): Flight[] => {
    const airlines = [
      { name: "Air India", code: "AI", type: "full" },
      { name: "Emirates", code: "EK", type: "premium" },
      { name: "United Airlines", code: "UA", type: "full" },
      { name: "Delta Air Lines", code: "DL", type: "full" },
      { name: "British Airways", code: "BA", type: "full" },
      { name: "Lufthansa", code: "LH", type: "full" },
      { name: "Qatar Airways", code: "QR", type: "premium" },
      { name: "Singapore Airlines", code: "SQ", type: "premium" },
      { name: "Turkish Airlines", code: "TK", type: "full" },
      { name: "IndiGo", code: "6E", type: "lcc" },
      { name: "Air Canada", code: "AC", type: "full" },
      { name: "Vistara", code: "UK", type: "full" },
    ];
    const times = ["01:30","05:15","06:45","08:20","09:50","11:10","13:00","14:30","16:15","18:00","20:30","22:45"];
    const durations = [510,615,765,860,1010,550,660,810,915,465,1040,1140];
    const arrTimes = ["14:00","18:30","22:00","05:40","08:10","22:20","02:00","06:00","09:30","03:45","15:50","19:45"];
    const aircraft = ["Boeing 777-300ER","Airbus A380-800","Boeing 787-9","Airbus A350-900","Boeing 737 MAX 8","Airbus A321neo"];
    const stops = [0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0];
    const stopAirports = [null,null,"DXB","LHR",null,"DOH",null,"IST","FRA",null,"SIN",null];
    const stopCities = [null,null,"Dubai","London",null,"Doha",null,"Istanbul","Frankfurt",null,"Singapore",null];
    const layovers = [null,null,"2h 15m","3h 00m",null,"1h 45m",null,"2h 30m","2h 00m",null,"3h 15m",null];

    const cabin = data.cabin_class?.toLowerCase() || "economy";
    const priceMultiplier = cabin.includes("business") ? 3.5 : cabin.includes("first") ? 6 : 1;
    const basePrices = [320,450,380,520,610,490,350,580,420,190,680,550];

    const result = airlines.map((al, i) => ({
      id: `fallback-${i}`,
      airline: al.name,
      airline_code: al.code,
      airline_type: al.type,
      flight_number: `${al.code}-${1000 + Math.floor(Math.random() * 9000)}`,
      departure_time: times[i],
      arrival_time: arrTimes[i],
      next_day_arrival: false,
      duration: `${Math.floor(durations[i] / 60)}h ${durations[i] % 60}m`,
      duration_minutes: durations[i],
      stops: stops[i],
      stop_airport: stopAirports[i],
      stop_city: stopCities[i],
      layover_duration: layovers[i],
      price: Math.round(basePrices[i] * priceMultiplier),
      refundable: i % 3 === 0,
      cabin_baggage: "7 kg",
      checkin_baggage: cabin.includes("economy") ? "23 kg" : "32 kg",
      aircraft: aircraft[i % aircraft.length],
      seats_left: Math.random() < 0.3 ? Math.floor(Math.random() * 5) + 1 : null,
      tags: [] as string[],
    }));

    result.sort((a, b) => a.price - b.price);
    if (result[0]) result[0].tags.push("Cheapest");
    const fastest = [...result].sort((a, b) => a.duration_minutes - b.duration_minutes)[0];
    if (fastest) fastest.tags.push("Fastest");

    return result;
  }, []);

  const fetchFlights = useCallback(async (data: SearchData) => {
    setLoading(true);
    setIsFallback(false);

    // Check cache first
    const cacheKey = getCacheKey(data);
    const cached = getCachedFlights(cacheKey);
    if (cached) {
      setFlights(cached);
      updatePriceBounds(cached);
      setLoading(false);
      return;
    }

    try {
      const { data: result, error: fnError } = await supabase.functions.invoke("generate-flights", {
        body: {
          from_city: data.from_city,
          to_city: data.to_city,
          from_iata: data.from_iata,
          to_iata: data.to_iata,
          departure_date: data.departure_date,
          return_date: data.return_date,
          adults: data.adults,
          children: data.children,
          infants: data.infants,
          cabin_class: data.cabin_class,
          trip_type: data.trip_type,
        },
      });

      if (fnError) throw fnError;
      if (result?.error) throw new Error(result.error);

      const flightData = result?.flights || [];
      setFlights(flightData);
      updatePriceBounds(flightData);
      setCachedFlights(cacheKey, flightData);
    } catch (err) {
      console.error("Error fetching flights:", err);
      const fallback = generateFallbackFlights(data);
      setFlights(fallback);
      setIsFallback(true);
      updatePriceBounds(fallback);
    } finally {
      setLoading(false);
    }
  }, [updatePriceBounds, generateFallbackFlights]);

  useEffect(() => {
    const raw = sessionStorage.getItem("flight_search");
    if (!raw) {
      navigate("/flights", { replace: true });
      return;
    }
    const data = JSON.parse(raw) as SearchData;
    setSearchData(data);
    fetchFlights(data);
  }, [navigate, fetchFlights]);

  const uniqueAirlines = useMemo(() => {
    const map = new Map<string, string>();
    flights.forEach(f => map.set(f.airline_code, f.airline));
    return Array.from(map.entries());
  }, [flights]);

  const filteredFlights = useMemo(() => {
    return flights.filter(f => {
      if (f.price < priceRange[0] || f.price > priceRange[1]) return false;
      if (stopsFilter.length > 0 && !stopsFilter.includes(f.stops)) return false;
      if (airlinesFilter.length > 0 && !airlinesFilter.includes(f.airline_code)) return false;
      if (departureTimeFilter.length > 0) {
        const hour = parseInt(f.departure_time.split(":")[0]);
        const matches = departureTimeFilter.some(t => {
          if (t === "morning") return hour >= 6 && hour < 12;
          if (t === "afternoon") return hour >= 12 && hour < 18;
          if (t === "evening") return hour >= 18 && hour < 22;
          if (t === "night") return hour >= 22 || hour < 6;
          return false;
        });
        if (!matches) return false;
      }
      return true;
    });
  }, [flights, priceRange, stopsFilter, airlinesFilter, departureTimeFilter]);

  const sortedFlights = useMemo(() => {
    const sorted = [...filteredFlights];
    switch (sortBy) {
      case "price":
        return sorted.sort((a, b) => a.price - b.price);
      case "duration":
        return sorted.sort((a, b) => (a.duration_minutes || parseDurationMinutes(a.duration)) - (b.duration_minutes || parseDurationMinutes(b.duration)));
      case "departure":
        return sorted.sort((a, b) => parseTime(a.departure_time) - parseTime(b.departure_time));
      case "best":
      default:
        return sorted.sort((a, b) => {
          const score = (f: Flight) => f.price * 0.4 + (f.duration_minutes || parseDurationMinutes(f.duration)) * 100 * 0.3 + f.stops * 50000 * 0.3;
          return score(a) - score(b);
        });
    }
  }, [filteredFlights, sortBy]);

  const toggleFilter = <T,>(arr: T[], val: T, setter: (v: T[]) => void) => {
    setter(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);
  };

  const formatPrice = (price: number) => `$${price.toLocaleString("en-US")}`;

  // Quick stats for sort buttons
  const cheapestPrice = useMemo(() => {
    if (filteredFlights.length === 0) return null;
    return Math.min(...filteredFlights.map(f => f.price));
  }, [filteredFlights]);

  const fastestDuration = useMemo(() => {
    if (filteredFlights.length === 0) return null;
    const min = Math.min(...filteredFlights.map(f => f.duration_minutes || parseDurationMinutes(f.duration)));
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}h ${m}m`;
  }, [filteredFlights]);

  if (!searchData) return null;

  return (
    <Layout title={`Flights ${searchData.from_iata} → ${searchData.to_iata} | Vayu Travels`} description="Search results for flights">
      {/* Top bar */}
      <div className="bg-brand-gradient pt-24 pb-4">
        <div className="container-site">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-white">
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2">
                <span className="font-bold text-sm">{searchData.from_iata}</span>
                <ArrowRight className="w-4 h-4" />
                <span className="font-bold text-sm">{searchData.to_iata}</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-white/80 text-xs">
                <span>{searchData.departure_date}</span>
                <span>•</span>
                <span>{searchData.passengers} Pax</span>
                <span>•</span>
                <span>{searchData.cabin_class}</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/flights")}
              className="text-white/80 hover:text-white text-sm font-medium underline underline-offset-2"
            >
              Modify Search
            </button>
          </div>
        </div>
      </div>

      {/* Sort bar with price/duration hints */}
      <div className="bg-card border-b border-border sticky top-[72px] z-30">
        <div className="container-site">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-1">
              <button
                className="md:hidden flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-lg text-sm font-medium text-foreground mr-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
              {([
                { key: "best" as SortOption, label: "Best", sub: null },
                { key: "price" as SortOption, label: "Cheapest", sub: cheapestPrice ? `$${cheapestPrice}` : null },
                { key: "duration" as SortOption, label: "Fastest", sub: fastestDuration },
                { key: "departure" as SortOption, label: "Earliest", sub: null },
              ]).map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setSortBy(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex flex-col items-center ${
                    sortBy === opt.key
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.sub && (
                    <span className={`text-[10px] leading-tight ${sortBy === opt.key ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {opt.sub}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {!loading && (
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{sortedFlights.length}</span> flights found
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-muted/40 min-h-screen">
        <div className="container-site py-6">
          <div className="flex gap-6">
            {/* Filters sidebar */}
            <aside
              className={`${
                showFilters ? "fixed inset-0 z-50 bg-background p-4 overflow-y-auto" : "hidden"
              } md:block md:relative md:inset-auto md:z-auto md:bg-transparent md:p-0 w-full md:w-[280px] flex-shrink-0`}
            >
              <div className="bg-card rounded-2xl border border-border p-5 md:sticky md:top-[140px]">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display font-bold text-foreground flex items-center gap-2">
                    <Filter className="w-4 h-4 text-primary" />
                    Filters
                  </h3>
                  <button className="md:hidden" onClick={() => setShowFilters(false)}>
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Price */}
                {!isFallback && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-foreground mb-3">Price Range</h4>
                    <Slider
                      min={0}
                      max={maxPrice}
                      step={50}
                      value={priceRange}
                      onValueChange={v => setPriceRange(v as [number, number])}
                      className="mb-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{formatPrice(priceRange[0])}</span>
                      <span>{formatPrice(priceRange[1])}</span>
                    </div>
                  </div>
                )}

                {/* Stops */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Stops</h4>
                  <div className="space-y-2">
                    {[
                      { val: 0, label: "Non-stop" },
                      { val: 1, label: "1 Stop" },
                    ].map(({ val, label }) => (
                      <label key={val} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={stopsFilter.includes(val)}
                          onChange={() => toggleFilter(stopsFilter, val, setStopsFilter)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors">{label}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          ({flights.filter(f => f.stops === val).length})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Airlines */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Airlines</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {uniqueAirlines.map(([code, name]) => (
                      <label key={code} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={airlinesFilter.includes(code)}
                          onChange={() => toggleFilter(airlinesFilter, code, setAirlinesFilter)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0"
                          style={{ backgroundColor: getAirlineColor(code) }}
                        >
                          {code}
                        </div>
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors truncate">{name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Departure time */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Departure Time</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { val: "morning", label: "Morning", sub: "6AM–12PM" },
                      { val: "afternoon", label: "Afternoon", sub: "12–6PM" },
                      { val: "evening", label: "Evening", sub: "6–10PM" },
                      { val: "night", label: "Night", sub: "10PM–6AM" },
                    ].map(({ val, label, sub }) => (
                      <button
                        key={val}
                        onClick={() => toggleFilter(departureTimeFilter, val, setDepartureTimeFilter)}
                        className={`p-2 rounded-lg border text-center transition-all text-xs ${
                          departureTimeFilter.includes(val)
                            ? "border-primary bg-primary/10 text-primary font-semibold"
                            : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        <p className="font-medium">{label}</p>
                        <p className="text-[10px] opacity-70">{sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setPriceRange([0, maxPrice]);
                    setStopsFilter([]);
                    setAirlinesFilter([]);
                    setDepartureTimeFilter([]);
                    setShowFilters(false);
                  }}
                  className="w-full py-2 text-sm text-primary font-medium hover:underline"
                >
                  Clear All Filters
                </button>
              </div>
            </aside>

            {/* Results */}
            <main className="flex-1 min-w-0">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground font-medium">Loading flight results...</p>
                </div>
              ) : sortedFlights.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Plane className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="font-display font-bold text-foreground mb-2">No flights match your filters</h3>
                  <p className="text-muted-foreground text-sm">Try adjusting your filters to see more results.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {isFallback && (
                    <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 md:p-5 mb-4">
                      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-amber-900 dark:text-amber-200 text-sm">Call Us for Exact Pricing & Best Deals</p>
                            <p className="text-amber-700 dark:text-amber-400 text-xs mt-0.5">Contact our agents for the best fares and availability!</p>
                          </div>
                        </div>
                        {settings.contact_phone && (
                          <a
                            href={`tel:${settings.contact_phone.replace(/\s/g, "")}`}
                            className="flex-shrink-0 inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm"
                          >
                            <Phone className="w-4 h-4" />
                            {settings.contact_phone}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {sortedFlights.map((flight, idx) => (
                    <FlightCard key={flight.id} flight={flight} searchData={searchData} index={idx} phone={settings.contact_phone || ""} isFallback={isFallback} />
                  ))}

                  {/* Premium Support Bar */}
                  {settings.contact_phone && (
                    <div className="mt-6 bg-gradient-to-r from-primary/5 via-background to-cta/5 border border-border rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 md:p-6">
                      <div className="flex flex-col md:flex-row items-center gap-5 md:gap-8">
                        <div className="flex items-center gap-4 flex-1 text-center md:text-left">
                          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Headset className="w-7 h-7 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">24/7 Customer Support</p>
                            <a
                              href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                              className="text-xl md:text-2xl font-display font-bold text-primary hover:underline"
                            >
                              {settings.contact_phone}
                            </a>
                            <p className="text-xs text-muted-foreground mt-0.5">Call us anytime for instant assistance</p>
                          </div>
                        </div>
                        <a
                          href="/contact"
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-cta to-cta/85 text-white font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap w-full md:w-auto justify-center"
                        >
                          Free Enquiry
                          <ArrowRightCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function FlightCard({ flight, searchData, index, phone, isFallback = false }: { flight: Flight; searchData: SearchData; index: number; phone: string; isFallback?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const color = getAirlineColor(flight.airline_code);

  return (
    <div
      className="bg-card rounded-2xl border border-border overflow-hidden transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 animate-fade-in"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Tags row */}
      {flight.tags && flight.tags.length > 0 && (
        <div className="flex gap-0">
          {flight.tags.map(tag => {
            const cfg = TAG_CONFIG[tag];
            if (!cfg) return null;
            const Icon = cfg.icon;
            return (
              <div key={tag} className={`px-3 py-1 text-xs font-bold flex items-center gap-1 border-b ${cfg.bg} ${cfg.color}`}>
                <Icon className="w-3 h-3" />
                {tag}
              </div>
            );
          })}
        </div>
      )}

      <div className="p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Airline info */}
          <div className="flex items-center gap-3 md:w-[160px] flex-shrink-0">
            <img
              src={`https://pics.avs.io/60/60/${flight.airline_code}.png`}
              alt={flight.airline}
              className="w-10 h-10 rounded-xl flex-shrink-0 object-contain bg-muted"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
                const fallback = target.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <div
              className="w-10 h-10 rounded-xl items-center justify-center text-white font-bold text-xs flex-shrink-0 hidden"
              style={{ backgroundColor: color }}
            >
              {flight.airline_code}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{flight.airline}</p>
              <p className="text-xs text-muted-foreground">{flight.flight_number}</p>
            </div>
          </div>

          {/* Flight times */}
          <div className="flex-1 flex items-center gap-3 md:gap-4">
            <div className="text-center min-w-[60px]">
              <p className="text-xl md:text-2xl font-bold text-foreground leading-tight">{flight.departure_time}</p>
              <p className="text-xs text-muted-foreground font-medium">{searchData.from_iata}</p>
            </div>

            <div className="flex-1 flex flex-col items-center gap-1 px-2">
              <p className="text-xs text-muted-foreground font-medium">{flight.duration}</p>
              <div className="w-full flex items-center gap-1">
                <div className="h-px flex-1 bg-border" />
                {flight.stops === 0 ? (
                  <Plane className="w-3.5 h-3.5 text-primary rotate-90 flex-shrink-0" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-cta border-2 border-background flex-shrink-0" />
                )}
                <div className="h-px flex-1 bg-border" />
              </div>
              <p className={`text-xs font-medium ${flight.stops === 0 ? "text-green-600" : "text-cta"}`}>
                {flight.stops === 0 ? "Non-stop" : `${flight.stops} Stop`}
                {flight.stop_city ? ` · ${flight.stop_city}` : ""}
              </p>
            </div>

            <div className="text-center min-w-[60px]">
              <p className="text-xl md:text-2xl font-bold text-foreground leading-tight">
                {flight.arrival_time}
                {flight.next_day_arrival && (
                  <sup className="text-[10px] text-cta font-semibold ml-0.5">+1</sup>
                )}
              </p>
              <p className="text-xs text-muted-foreground font-medium">{searchData.to_iata}</p>
            </div>
          </div>

          {/* Price + CTA */}
          <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:w-[180px] flex-shrink-0">
            {!isFallback && (
              <div className="text-right">
                <p className="text-2xl font-display font-bold text-primary">${flight.price.toLocaleString("en-US")}</p>
                <p className="text-xs text-muted-foreground">per person</p>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <button className="btn-cta text-sm px-5 py-2.5 rounded-xl font-semibold whitespace-nowrap">
                Select Flight
              </button>
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Now
              </a>
            </div>
          </div>
        </div>

        {/* Tags row */}
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-border">
          {/* Seat availability */}
          {flight.seats_left !== null && flight.seats_left <= 5 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-red-50 text-red-600 border border-red-200 animate-pulse">
              <Users className="w-3 h-3" />
              Only {flight.seats_left} seat{flight.seats_left > 1 ? "s" : ""} left
            </span>
          )}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
            flight.refundable
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-600 border border-red-200"
          }`}>
            <Shield className="w-3 h-3" />
            {flight.refundable ? "Refundable" : "Non-refundable"}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-muted text-muted-foreground">
            <Luggage className="w-3 h-3" />
            Cabin: {flight.cabin_baggage}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-muted text-muted-foreground">
            <Luggage className="w-3 h-3" />
            Check-in: {flight.checkin_baggage}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="ml-auto text-xs text-primary font-medium flex items-center gap-0.5 hover:underline"
          >
            {expanded ? "Less" : "Details"}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-5 pb-4 pt-0 animate-fade-in">
          <div className="bg-muted/60 rounded-xl p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground text-xs mb-0.5">Aircraft</p>
              <p className="font-medium text-foreground">{flight.aircraft}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-0.5">Flight No.</p>
              <p className="font-medium text-foreground">{flight.flight_number}</p>
            </div>
            {flight.stops > 0 && flight.stop_airport && (
              <>
                <div>
                  <p className="text-muted-foreground text-xs mb-0.5">Layover Airport</p>
                  <p className="font-medium text-foreground">{flight.stop_airport}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-0.5">Layover Duration</p>
                  <p className="font-medium text-foreground">{flight.layover_duration || "—"}</p>
                </div>
              </>
            )}
            <div>
              <p className="text-muted-foreground text-xs mb-0.5">Cabin Class</p>
              <p className="font-medium text-foreground">{searchData.cabin_class}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-0.5">Fare Type</p>
              <p className="font-medium text-foreground">{flight.refundable ? "Refundable" : "Non-refundable"}</p>
            </div>
            {flight.seats_left !== null && (
              <div>
                <p className="text-muted-foreground text-xs mb-0.5">Availability</p>
                <p className={`font-medium ${flight.seats_left <= 5 ? "text-red-600" : "text-foreground"}`}>
                  {flight.seats_left} seat{flight.seats_left > 1 ? "s" : ""} left
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
