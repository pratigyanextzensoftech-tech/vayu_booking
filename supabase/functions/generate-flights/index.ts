import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Major airlines with their codes
const AIRLINES = [
  { airline: "Air India", airline_code: "AI", aircraft: ["Boeing 787", "Airbus A321", "Boeing 777"] },
  { airline: "Emirates", airline_code: "EK", aircraft: ["Boeing 777", "Airbus A380"] },
  { airline: "Qatar Airways", airline_code: "QR", aircraft: ["Boeing 787", "Airbus A350"] },
  { airline: "Singapore Airlines", airline_code: "SQ", aircraft: ["Airbus A350", "Boeing 787"] },
  { airline: "Etihad Airways", airline_code: "EY", aircraft: ["Boeing 787", "Boeing 777"] },
  { airline: "Turkish Airlines", airline_code: "TK", aircraft: ["Boeing 787", "Airbus A330"] },
  { airline: "Lufthansa", airline_code: "LH", aircraft: ["Airbus A350", "Boeing 747"] },
  { airline: "British Airways", airline_code: "BA", aircraft: ["Boeing 787", "Airbus A380"] },
  { airline: "United Airlines", airline_code: "UA", aircraft: ["Boeing 777", "Boeing 787"] },
  { airline: "Delta Air Lines", airline_code: "DL", aircraft: ["Airbus A350", "Boeing 767"] },
  { airline: "American Airlines", airline_code: "AA", aircraft: ["Boeing 787", "Boeing 777"] },
  { airline: "IndiGo", airline_code: "6E", aircraft: ["Airbus A320", "Airbus A321neo"] },
];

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
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateFlightNumber(code: string): string {
  return `${code}-${randInt(100, 9999)}`;
}

function generateDepartureTime(index: number, total: number): string {
  // Spread times across the day
  const baseHour = Math.floor((index / total) * 22) + 1; // 1:00 to 23:00
  const minute = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  return `${String(baseHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function addDuration(depTime: string, durationMinutes: number): string {
  const [h, m] = depTime.split(":").map(Number);
  const totalMin = h * 60 + m + durationMinutes;
  const arrH = Math.floor(totalMin / 60) % 24;
  const arrM = totalMin % 60;
  return `${String(arrH).padStart(2, "0")}:${String(arrM).padStart(2, "0")}`;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function getCabinMultiplier(cabin: string): number {
  const c = (cabin || "economy").toLowerCase();
  if (c.includes("business")) return 3 + Math.random() * 2;
  if (c.includes("first")) return 5 + Math.random() * 3;
  if (c.includes("premium")) return 1.5 + Math.random() * 0.5;
  return 1;
}

function getBaggageInfo(cabin: string) {
  const c = (cabin || "economy").toLowerCase();
  if (c.includes("first")) return { cabin_baggage: "10 kg", checkin_baggage: "40 kg" };
  if (c.includes("business")) return { cabin_baggage: "10 kg", checkin_baggage: "30 kg" };
  if (c.includes("premium")) return { cabin_baggage: "10 kg", checkin_baggage: "25 kg" };
  return { cabin_baggage: "7 kg", checkin_baggage: pick(["15 kg", "23 kg", "25 kg"]) };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { from_city, to_city, from_iata, to_iata, departure_date, return_date, adults, children, infants, cabin_class, trip_type } = await req.json();

    const totalCount = 12;
    const cabinMultiplier = getCabinMultiplier(cabin_class);

    // Base price range (economy USD) — varies by route type
    const baseMin = 350;
    const baseMax = 900;

    const flights = [];
    const usedAirlines = [...AIRLINES].sort(() => Math.random() - 0.5);

    for (let i = 0; i < totalCount; i++) {
      const airlineInfo = usedAirlines[i % usedAirlines.length];
      const isNonstop = Math.random() > 0.4; // 60% nonstop
      const baseDurationMin = randInt(480, 1080); // 8h to 18h for international
      const stopDurationMin = isNonstop ? 0 : randInt(90, 240);
      const totalDuration = baseDurationMin + stopDurationMin;

      const depTime = generateDepartureTime(i, totalCount);
      const arrTime = addDuration(depTime, totalDuration);

      const basePrice = randInt(baseMin, baseMax);
      const price = Math.round(basePrice * cabinMultiplier);

      const stopInfo = isNonstop ? null : pick(STOP_AIRPORTS.filter(s => s.code !== from_iata && s.code !== to_iata));
      const baggage = getBaggageInfo(cabin_class);

      flights.push({
        id: `fl-${Date.now()}-${i}`,
        airline: airlineInfo.airline,
        airline_code: airlineInfo.airline_code,
        flight_number: generateFlightNumber(airlineInfo.airline_code),
        departure_time: depTime,
        arrival_time: arrTime,
        duration: formatDuration(totalDuration),
        stops: isNonstop ? 0 : 1,
        stop_airport: stopInfo?.code || null,
        stop_city: stopInfo?.city || null,
        layover_duration: stopInfo ? formatDuration(stopDurationMin) : null,
        price,
        refundable: Math.random() > 0.5,
        cabin_baggage: baggage.cabin_baggage,
        checkin_baggage: baggage.checkin_baggage,
        aircraft: pick(airlineInfo.aircraft),
      });
    }

    // Sort by price
    flights.sort((a, b) => a.price - b.price);

    return new Response(JSON.stringify({ flights, count: flights.length }), {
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
