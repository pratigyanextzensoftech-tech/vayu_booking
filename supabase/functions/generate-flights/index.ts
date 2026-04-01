import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Comprehensive airline data
const AIRLINES = [
  { airline: "Air India", code: "AI", hub: "DEL", type: "full", aircraft: ["Boeing 787-9", "Airbus A321neo", "Boeing 777-300ER"] },
  { airline: "IndiGo", code: "6E", hub: "DEL", type: "lcc", aircraft: ["Airbus A320neo", "Airbus A321neo", "ATR 72-600"] },
  { airline: "SpiceJet", code: "SG", hub: "DEL", type: "lcc", aircraft: ["Boeing 737 MAX 8", "Boeing 737-800"] },
  { airline: "Vistara", code: "UK", hub: "DEL", type: "full", aircraft: ["Boeing 787-9", "Airbus A321neo", "Airbus A320neo"] },
  { airline: "Emirates", code: "EK", hub: "DXB", type: "premium", aircraft: ["Boeing 777-300ER", "Airbus A380-800"] },
  { airline: "Qatar Airways", code: "QR", hub: "DOH", type: "premium", aircraft: ["Boeing 787-9", "Airbus A350-900", "Airbus A380-800"] },
  { airline: "Singapore Airlines", code: "SQ", hub: "SIN", type: "premium", aircraft: ["Airbus A350-900", "Boeing 787-10", "Airbus A380-800"] },
  { airline: "Etihad Airways", code: "EY", hub: "AUH", type: "premium", aircraft: ["Boeing 787-9", "Boeing 777-300ER"] },
  { airline: "Turkish Airlines", code: "TK", hub: "IST", type: "full", aircraft: ["Boeing 787-9", "Airbus A330-300", "Airbus A350-900"] },
  { airline: "Lufthansa", code: "LH", hub: "FRA", type: "full", aircraft: ["Airbus A350-900", "Boeing 747-8", "Airbus A320neo"] },
  { airline: "British Airways", code: "BA", hub: "LHR", type: "full", aircraft: ["Boeing 787-9", "Airbus A380-800", "Airbus A350-1000"] },
  { airline: "United Airlines", code: "UA", hub: "EWR", type: "full", aircraft: ["Boeing 777-300ER", "Boeing 787-10", "Boeing 767-400ER"] },
  { airline: "Delta Air Lines", code: "DL", hub: "ATL", type: "full", aircraft: ["Airbus A350-900", "Boeing 767-400ER", "Airbus A330-900neo"] },
  { airline: "American Airlines", code: "AA", hub: "DFW", type: "full", aircraft: ["Boeing 787-9", "Boeing 777-300ER", "Airbus A321XLR"] },
  { airline: "Air Canada", code: "AC", hub: "YYZ", type: "full", aircraft: ["Boeing 787-9", "Boeing 777-300ER", "Airbus A330-300"] },
  { airline: "KLM", code: "KL", hub: "AMS", type: "full", aircraft: ["Boeing 787-10", "Boeing 777-300ER", "Airbus A330-200"] },
  { airline: "Air France", code: "AF", hub: "CDG", type: "full", aircraft: ["Boeing 787-9", "Airbus A350-900", "Airbus A330-200"] },
  { airline: "Japan Airlines", code: "JL", hub: "NRT", type: "full", aircraft: ["Boeing 787-9", "Boeing 777-300ER", "Airbus A350-900"] },
  { airline: "ANA", code: "NH", hub: "NRT", type: "full", aircraft: ["Boeing 787-10", "Boeing 777-300ER", "Airbus A380-800"] },
  { airline: "Cathay Pacific", code: "CX", hub: "HKG", type: "premium", aircraft: ["Airbus A350-1000", "Boeing 777-300ER", "Airbus A330-300"] },
  { airline: "Thai Airways", code: "TG", hub: "BKK", type: "full", aircraft: ["Boeing 787-9", "Airbus A350-900", "Boeing 777-300ER"] },
  { airline: "Malaysia Airlines", code: "MH", hub: "KUL", type: "full", aircraft: ["Airbus A350-900", "Airbus A330-300", "Boeing 737-800"] },
  { airline: "Korean Air", code: "KE", hub: "ICN", type: "full", aircraft: ["Boeing 787-9", "Boeing 777-300ER", "Airbus A380-800"] },
  { airline: "Swiss International", code: "LX", hub: "ZRH", type: "full", aircraft: ["Boeing 777-300ER", "Airbus A330-300", "Airbus A220-300"] },
  { airline: "Qantas", code: "QF", hub: "SYD", type: "premium", aircraft: ["Boeing 787-9", "Airbus A380-800", "Airbus A330-200"] },
  { airline: "Air Arabia", code: "G9", hub: "SHJ", type: "lcc", aircraft: ["Airbus A320neo", "Airbus A321neo LR"] },
  { airline: "Flydubai", code: "FZ", hub: "DXB", type: "lcc", aircraft: ["Boeing 737 MAX 8", "Boeing 737-800"] },
  { airline: "AirAsia", code: "AK", hub: "KUL", type: "lcc", aircraft: ["Airbus A320neo", "Airbus A321neo"] },
  { airline: "GoFirst", code: "G8", hub: "BOM", type: "lcc", aircraft: ["Airbus A320neo"] },
  { airline: "Akasa Air", code: "QP", hub: "BOM", type: "lcc", aircraft: ["Boeing 737 MAX 8"] },
];

// Airport coordinates for distance calculation
const AIRPORT_COORDS: Record<string, { lat: number; lng: number; city: string }> = {
  DEL: { lat: 28.5665, lng: 77.1031, city: "New Delhi" },
  BOM: { lat: 19.0896, lng: 72.8656, city: "Mumbai" },
  BLR: { lat: 13.1986, lng: 77.7066, city: "Bangalore" },
  MAA: { lat: 12.9941, lng: 80.1709, city: "Chennai" },
  CCU: { lat: 22.6547, lng: 88.4467, city: "Kolkata" },
  HYD: { lat: 17.2403, lng: 78.4294, city: "Hyderabad" },
  COK: { lat: 10.152, lng: 76.4019, city: "Kochi" },
  GOI: { lat: 15.3809, lng: 73.8314, city: "Goa" },
  AMD: { lat: 23.0772, lng: 72.6347, city: "Ahmedabad" },
  JAI: { lat: 26.8242, lng: 75.8122, city: "Jaipur" },
  DXB: { lat: 25.2532, lng: 55.3657, city: "Dubai" },
  AUH: { lat: 24.433, lng: 54.6511, city: "Abu Dhabi" },
  DOH: { lat: 25.2731, lng: 51.6081, city: "Doha" },
  SIN: { lat: 1.3644, lng: 103.9915, city: "Singapore" },
  BKK: { lat: 13.6900, lng: 100.7501, city: "Bangkok" },
  KUL: { lat: 2.7456, lng: 101.7099, city: "Kuala Lumpur" },
  HKG: { lat: 22.308, lng: 113.9185, city: "Hong Kong" },
  NRT: { lat: 35.7647, lng: 140.3864, city: "Tokyo" },
  ICN: { lat: 37.4602, lng: 126.4407, city: "Seoul" },
  LHR: { lat: 51.47, lng: -0.4543, city: "London" },
  CDG: { lat: 49.0097, lng: 2.5479, city: "Paris" },
  FRA: { lat: 50.0379, lng: 8.5622, city: "Frankfurt" },
  AMS: { lat: 52.3086, lng: 4.7639, city: "Amsterdam" },
  ZRH: { lat: 47.4647, lng: 8.5492, city: "Zurich" },
  IST: { lat: 41.2753, lng: 28.7519, city: "Istanbul" },
  JFK: { lat: 40.6413, lng: -73.7781, city: "New York" },
  EWR: { lat: 40.6895, lng: -74.1745, city: "Newark" },
  LAX: { lat: 33.9425, lng: -118.408, city: "Los Angeles" },
  ORD: { lat: 41.9742, lng: -87.9073, city: "Chicago" },
  SFO: { lat: 37.6213, lng: -122.379, city: "San Francisco" },
  ATL: { lat: 33.6407, lng: -84.4277, city: "Atlanta" },
  DFW: { lat: 32.8998, lng: -97.0403, city: "Dallas" },
  YYZ: { lat: 43.6777, lng: -79.6248, city: "Toronto" },
  YVR: { lat: 49.1947, lng: -123.1792, city: "Vancouver" },
  SYD: { lat: -33.9461, lng: 151.177, city: "Sydney" },
  MEL: { lat: -37.6733, lng: 144.8433, city: "Melbourne" },
  SHJ: { lat: 25.3286, lng: 55.5172, city: "Sharjah" },
};

const STOP_AIRPORTS = [
  { code: "DXB", city: "Dubai" },
  { code: "DOH", city: "Doha" },
  { code: "IST", city: "Istanbul" },
  { code: "SIN", city: "Singapore" },
  { code: "AUH", city: "Abu Dhabi" },
  { code: "FRA", city: "Frankfurt" },
  { code: "LHR", city: "London" },
  { code: "DEL", city: "New Delhi" },
  { code: "BOM", city: "Mumbai" },
  { code: "BKK", city: "Bangkok" },
  { code: "KUL", city: "Kuala Lumpur" },
  { code: "HKG", city: "Hong Kong" },
  { code: "AMS", city: "Amsterdam" },
  { code: "CDG", city: "Paris" },
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateFlightDuration(distKm: number): number {
  // Cruise speed ~850 km/h, add ~45 min for taxi/climb/descent
  const cruiseTime = (distKm / 850) * 60;
  return Math.round(cruiseTime + 45);
}

function getCabinMultiplier(cabin: string): number {
  const c = (cabin || "economy").toLowerCase();
  if (c.includes("first")) return 5 + Math.random() * 3;
  if (c.includes("business")) return 3 + Math.random() * 2;
  if (c.includes("premium")) return 1.5 + Math.random() * 0.5;
  return 1;
}

function getWeekendSurge(dateStr: string): number {
  if (!dateStr) return 1;
  try {
    const d = new Date(dateStr);
    const day = d.getDay();
    // Friday, Saturday, Sunday
    if (day === 5) return 1.15;
    if (day === 6) return 1.25;
    if (day === 0) return 1.2;
    // Tuesday/Wednesday cheapest
    if (day === 2 || day === 3) return 0.9;
    return 1;
  } catch { return 1; }
}

function getDaysAheadMultiplier(dateStr: string): number {
  if (!dateStr) return 1;
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const days = Math.floor((d.getTime() - now.getTime()) / 86400000);
    if (days <= 3) return 1.4;  // Last minute
    if (days <= 7) return 1.25;
    if (days <= 14) return 1.1;
    if (days >= 60) return 0.85;
    if (days >= 30) return 0.9;
    return 1;
  } catch { return 1; }
}

function getBaggageInfo(cabin: string, airlineType: string) {
  const c = (cabin || "economy").toLowerCase();
  if (c.includes("first")) return { cabin_baggage: "10 kg", checkin_baggage: "40 kg" };
  if (c.includes("business")) return { cabin_baggage: "10 kg", checkin_baggage: "30 kg" };
  if (c.includes("premium")) return { cabin_baggage: "10 kg", checkin_baggage: "25 kg" };
  if (airlineType === "lcc") return { cabin_baggage: "7 kg", checkin_baggage: pick(["15 kg", "20 kg"]) };
  return { cabin_baggage: "7 kg", checkin_baggage: pick(["23 kg", "25 kg", "30 kg"]) };
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function addMinutes(timeStr: string, mins: number): { time: string; nextDay: boolean } {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m + mins;
  const nextDay = total >= 1440;
  const arrH = Math.floor(total / 60) % 24;
  const arrM = total % 60;
  return { time: `${String(arrH).padStart(2, "0")}:${String(arrM).padStart(2, "0")}`, nextDay };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { from_iata, to_iata, departure_date, cabin_class } = await req.json();

    const fromCoord = AIRPORT_COORDS[from_iata];
    const toCoord = AIRPORT_COORDS[to_iata];

    // Calculate distance-based duration
    let distKm = 5000; // default for unknown airports
    if (fromCoord && toCoord) {
      distKm = haversineDistance(fromCoord.lat, fromCoord.lng, toCoord.lat, toCoord.lng);
    }

    const isDomestic = distKm < 2000;
    const isShortHaul = distKm < 4000;
    const baseDurationMin = estimateFlightDuration(distKm);

    // Determine flight count: 8-18
    const flightCount = randInt(8, 18);
    const cabinMultiplier = getCabinMultiplier(cabin_class);
    const weekendSurge = getWeekendSurge(departure_date);
    const advanceMultiplier = getDaysAheadMultiplier(departure_date);

    // Base price per km (economy, USD)
    const pricePerKm = isDomestic ? 0.08 : isShortHaul ? 0.065 : 0.055;
    const basePrice = Math.round(distKm * pricePerKm);
    const minPrice = Math.max(basePrice * 0.7, isDomestic ? 40 : 150);
    const maxBasePrice = basePrice * 1.5;

    // Filter airlines relevant to the route
    const relevantAirlines = AIRLINES.filter(a => {
      if (isDomestic) {
        // For domestic Indian routes, prefer Indian carriers
        return ["AI", "6E", "SG", "UK", "G8", "QP"].includes(a.code) || Math.random() > 0.85;
      }
      return true;
    });

    const shuffled = [...relevantAirlines].sort(() => Math.random() - 0.5).slice(0, flightCount);

    // Generate departure times spread across the day
    const depTimes: string[] = [];
    for (let i = 0; i < flightCount; i++) {
      const baseHour = Math.floor((i / flightCount) * 22) + 1;
      const minute = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
      depTimes.push(`${String(baseHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    }

    const flights = [];

    for (let i = 0; i < flightCount; i++) {
      const airlineInfo = shuffled[i % shuffled.length];
      
      // Non-stop probability based on distance
      const nonstopProb = isDomestic ? 0.85 : isShortHaul ? 0.55 : 0.3;
      const isNonstop = Math.random() < nonstopProb;

      // Duration with variance ±15%
      const durationVariance = 1 + (Math.random() * 0.3 - 0.15);
      let flightDuration = Math.round(baseDurationMin * durationVariance);

      let stopDuration = 0;
      let stopInfo = null;
      if (!isNonstop) {
        stopDuration = randInt(90, 240);
        flightDuration += stopDuration;
        const validStops = STOP_AIRPORTS.filter(s => s.code !== from_iata && s.code !== to_iata);
        stopInfo = pick(validStops);
      }

      const depTime = depTimes[i];
      const { time: arrTime, nextDay } = addMinutes(depTime, flightDuration);

      // Price calculation with multiple factors
      const airlineTypeMult = airlineInfo.type === "lcc" ? 0.7 : airlineInfo.type === "premium" ? 1.35 : 1;
      const nonstopMult = isNonstop ? 1.1 : 0.9;
      const randomFactor = 0.85 + Math.random() * 0.3;

      const price = Math.round(
        Math.max(minPrice, basePrice * airlineTypeMult * nonstopMult * cabinMultiplier * weekendSurge * advanceMultiplier * randomFactor)
      );

      const baggage = getBaggageInfo(cabin_class, airlineInfo.type);

      // Seat availability (realistic scarcity)
      const seatsLeft = Math.random() < 0.3 ? randInt(1, 5) : Math.random() < 0.6 ? randInt(6, 15) : null;

      flights.push({
        id: `fl-${Date.now()}-${i}`,
        airline: airlineInfo.airline,
        airline_code: airlineInfo.code,
        airline_type: airlineInfo.type,
        flight_number: `${airlineInfo.code}-${randInt(100, 9999)}`,
        departure_time: depTime,
        arrival_time: arrTime,
        next_day_arrival: nextDay,
        duration: formatDuration(flightDuration),
        duration_minutes: flightDuration,
        stops: isNonstop ? 0 : 1,
        stop_airport: stopInfo?.code || null,
        stop_city: stopInfo?.city || null,
        layover_duration: stopInfo ? formatDuration(stopDuration) : null,
        price,
        refundable: airlineInfo.type === "lcc" ? Math.random() > 0.75 : Math.random() > 0.4,
        cabin_baggage: baggage.cabin_baggage,
        checkin_baggage: baggage.checkin_baggage,
        aircraft: pick(airlineInfo.aircraft),
        seats_left: seatsLeft,
      });
    }

    // Sort by price
    flights.sort((a, b) => a.price - b.price);

    // Add tags
    const cheapestId = flights[0]?.id;
    const fastestId = [...flights].sort((a, b) => a.duration_minutes - b.duration_minutes)[0]?.id;
    // Best = weighted score
    const bestId = [...flights].sort((a, b) => {
      const score = (f: typeof flights[0]) => f.price * 0.4 + f.duration_minutes * 5 * 0.3 + f.stops * 5000 * 0.3;
      return score(a) - score(b);
    })[0]?.id;

    const taggedFlights = flights.map(f => ({
      ...f,
      tags: [
        f.id === cheapestId ? "Cheapest" : null,
        f.id === fastestId ? "Fastest" : null,
        f.id === bestId ? "Best" : null,
      ].filter(Boolean),
    }));

    return new Response(JSON.stringify({ flights: taggedFlights, count: taggedFlights.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("generate-flights error:", err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
