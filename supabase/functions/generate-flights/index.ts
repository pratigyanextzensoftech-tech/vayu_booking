import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { from_iata, to_iata, departure_date, cabin_class, adults, children, infants } = await req.json();

    if (!from_iata || !to_iata) {
      return new Response(JSON.stringify({ error: "Missing from_iata or to_iata" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured, using fallback");
      return fallbackResponse(from_iata, to_iata, departure_date, cabin_class);
    }

    const totalPax = (adults || 1) + (children || 0) + (infants || 0);
    const cabinLabel = cabin_class || "Economy";
    const dateLabel = departure_date || "flexible date";

    const systemPrompt = `You are a flight search engine API. Generate realistic flight search results as JSON.
Rules:
- Return 10-15 flights as a JSON array
- Use REAL airline names and IATA codes that actually fly the route (e.g. Air India=AI, IndiGo=6E, Emirates=EK, etc.)
- Flight numbers must follow real format: airline IATA code + 3-4 digit number (e.g. AI-202, 6E-5431)
- Duration must be realistic based on the actual distance between ${from_iata} and ${to_iata}
- Prices in USD, realistic for ${cabinLabel} class. LCC airlines should be 20-30% cheaper. Premium airlines 30-50% more expensive.
- Mix of non-stop and 1-stop flights. For short routes (<2000km), prefer 80% non-stop. For long routes, include more 1-stop options.
- Departure times spread across the day (6 AM to 11 PM)
- For 1-stop flights, use realistic connecting airports (like DXB, DOH, SIN, IST, DEL, BOM, FRA, LHR)
- Include seat scarcity for ~30% of flights (1-8 seats left)
- Aircraft types must match what the airline actually operates
- Baggage: LCC = 7kg cabin + 15-20kg checkin; Full-service = 7kg cabin + 23-30kg checkin; Premium = 10kg cabin + 30-40kg checkin
- About 40% of full-service flights should be refundable, only ~20% of LCC

Return ONLY a valid JSON array (no markdown, no explanation). Each flight object must have exactly these fields:
{
  "airline": string,
  "airline_code": string (2-letter IATA),
  "airline_type": "lcc" | "full" | "premium",
  "flight_number": string,
  "departure_time": "HH:MM" (24h format),
  "arrival_time": "HH:MM" (24h format),
  "next_day_arrival": boolean,
  "duration": "Xh Ym" format,
  "duration_minutes": number,
  "stops": 0 or 1,
  "stop_airport": string|null (IATA code),
  "stop_city": string|null,
  "layover_duration": string|null ("Xh Ym"),
  "price": number (USD, per person),
  "refundable": boolean,
  "cabin_baggage": string,
  "checkin_baggage": string,
  "aircraft": string,
  "seats_left": number|null
}`;

    const userPrompt = `Generate flight results from ${from_iata} to ${to_iata} on ${dateLabel} for ${totalPax} passenger(s) in ${cabinLabel} class. Return ONLY a JSON array.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
      }),
    });

    if (!aiResponse.ok) {
      const status = aiResponse.status;
      const errorText = await aiResponse.text();
      console.error(`AI gateway error [${status}]:`, errorText);

      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Fallback to algorithmic generation
      console.log("AI failed, using fallback generation");
      return fallbackResponse(from_iata, to_iata, departure_date, cabin_class);
    }

    const aiData = await aiResponse.json();
    const rawContent = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from AI response (handle markdown code blocks)
    let cleanJson = rawContent.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
    }

    let flights: any[];
    try {
      flights = JSON.parse(cleanJson);
    } catch {
      console.error("Failed to parse AI response, using fallback. Raw:", rawContent.substring(0, 500));
      return fallbackResponse(from_iata, to_iata, departure_date, cabin_class);
    }

    if (!Array.isArray(flights) || flights.length === 0) {
      console.error("AI returned empty/invalid array, using fallback");
      return fallbackResponse(from_iata, to_iata, departure_date, cabin_class);
    }

    // Add IDs and compute tags
    const processedFlights = flights.map((f: any, i: number) => ({
      id: `fl-${Date.now()}-${i}`,
      airline: f.airline || "Unknown",
      airline_code: f.airline_code || "XX",
      airline_type: f.airline_type || "full",
      flight_number: f.flight_number || `XX-${100 + i}`,
      departure_time: f.departure_time || "08:00",
      arrival_time: f.arrival_time || "12:00",
      next_day_arrival: f.next_day_arrival || false,
      duration: f.duration || "4h 0m",
      duration_minutes: f.duration_minutes || 240,
      stops: f.stops ?? 0,
      stop_airport: f.stop_airport || null,
      stop_city: f.stop_city || null,
      layover_duration: f.layover_duration || null,
      price: typeof f.price === "number" ? f.price : 200,
      refundable: f.refundable ?? false,
      cabin_baggage: f.cabin_baggage || "7 kg",
      checkin_baggage: f.checkin_baggage || "23 kg",
      aircraft: f.aircraft || "Boeing 737-800",
      seats_left: f.seats_left ?? null,
      tags: [] as string[],
    }));

    // Sort by price
    processedFlights.sort((a: any, b: any) => a.price - b.price);

    // Add tags
    if (processedFlights.length > 0) {
      const cheapestId = processedFlights[0].id;
      const fastestId = [...processedFlights].sort((a: any, b: any) => a.duration_minutes - b.duration_minutes)[0].id;
      const bestId = [...processedFlights].sort((a: any, b: any) => {
        const score = (f: any) => f.price * 0.4 + f.duration_minutes * 5 * 0.3 + f.stops * 5000 * 0.3;
        return score(a) - score(b);
      })[0].id;

      processedFlights.forEach((f: any) => {
        if (f.id === cheapestId) f.tags.push("Cheapest");
        if (f.id === fastestId) f.tags.push("Fastest");
        if (f.id === bestId) f.tags.push("Best");
      });
    }

    return new Response(JSON.stringify({ flights: processedFlights, count: processedFlights.length, source: "ai" }), {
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

// ─── Fallback algorithmic generation (original logic) ───

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const AIRLINES = [
  { airline: "Air India", code: "AI", type: "full", aircraft: ["Boeing 787-9", "Airbus A321neo"] },
  { airline: "IndiGo", code: "6E", type: "lcc", aircraft: ["Airbus A320neo", "Airbus A321neo"] },
  { airline: "SpiceJet", code: "SG", type: "lcc", aircraft: ["Boeing 737 MAX 8"] },
  { airline: "Vistara", code: "UK", type: "full", aircraft: ["Boeing 787-9", "Airbus A321neo"] },
  { airline: "Emirates", code: "EK", type: "premium", aircraft: ["Boeing 777-300ER", "Airbus A380-800"] },
  { airline: "Qatar Airways", code: "QR", type: "premium", aircraft: ["Boeing 787-9", "Airbus A350-900"] },
  { airline: "Singapore Airlines", code: "SQ", type: "premium", aircraft: ["Airbus A350-900", "Boeing 787-10"] },
  { airline: "Turkish Airlines", code: "TK", type: "full", aircraft: ["Boeing 787-9", "Airbus A350-900"] },
  { airline: "Lufthansa", code: "LH", type: "full", aircraft: ["Airbus A350-900", "Airbus A320neo"] },
  { airline: "British Airways", code: "BA", type: "full", aircraft: ["Boeing 787-9", "Airbus A350-1000"] },
  { airline: "United Airlines", code: "UA", type: "full", aircraft: ["Boeing 777-300ER", "Boeing 787-10"] },
  { airline: "Delta Air Lines", code: "DL", type: "full", aircraft: ["Airbus A350-900", "Boeing 767-400ER"] },
];

const STOP_AIRPORTS = [
  { code: "DXB", city: "Dubai" }, { code: "DOH", city: "Doha" },
  { code: "IST", city: "Istanbul" }, { code: "SIN", city: "Singapore" },
  { code: "DEL", city: "New Delhi" }, { code: "BOM", city: "Mumbai" },
  { code: "FRA", city: "Frankfurt" }, { code: "LHR", city: "London" },
];

function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function addMinutes(timeStr: string, mins: number) {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m + mins;
  const arrH = Math.floor(total / 60) % 24;
  const arrM = total % 60;
  return { time: `${String(arrH).padStart(2, "0")}:${String(arrM).padStart(2, "0")}`, nextDay: total >= 1440 };
}

function fallbackResponse(from_iata: string, to_iata: string, departure_date: string, cabin_class: string) {
  const flightCount = randInt(8, 14);
  const cabinMult = (cabin_class || "economy").toLowerCase().includes("business") ? 3.5 : (cabin_class || "").toLowerCase().includes("first") ? 6 : 1;
  const basePrice = randInt(150, 600);

  const flights = [];
  for (let i = 0; i < flightCount; i++) {
    const airline = pick(AIRLINES);
    const isNonstop = Math.random() < 0.6;
    const baseDur = randInt(120, 600);
    const stopDur = isNonstop ? 0 : randInt(90, 200);
    const totalDur = baseDur + stopDur;
    const stopInfo = isNonstop ? null : pick(STOP_AIRPORTS.filter(s => s.code !== from_iata && s.code !== to_iata));

    const depHour = Math.floor((i / flightCount) * 20) + 2;
    const depMin = pick([0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const depTime = `${String(depHour).padStart(2, "0")}:${String(depMin).padStart(2, "0")}`;
    const { time: arrTime, nextDay } = addMinutes(depTime, totalDur);

    const typeMult = airline.type === "lcc" ? 0.7 : airline.type === "premium" ? 1.4 : 1;
    const price = Math.round(basePrice * typeMult * cabinMult * (0.85 + Math.random() * 0.3) * (isNonstop ? 1.1 : 0.9));

    flights.push({
      id: `fl-${Date.now()}-${i}`,
      airline: airline.airline,
      airline_code: airline.code,
      airline_type: airline.type,
      flight_number: `${airline.code}-${randInt(100, 9999)}`,
      departure_time: depTime,
      arrival_time: arrTime,
      next_day_arrival: nextDay,
      duration: formatDuration(totalDur),
      duration_minutes: totalDur,
      stops: isNonstop ? 0 : 1,
      stop_airport: stopInfo?.code || null,
      stop_city: stopInfo?.city || null,
      layover_duration: stopInfo ? formatDuration(stopDur) : null,
      price,
      refundable: airline.type !== "lcc" && Math.random() > 0.5,
      cabin_baggage: airline.type === "lcc" ? "7 kg" : "7 kg",
      checkin_baggage: airline.type === "lcc" ? "15 kg" : "23 kg",
      aircraft: pick(airline.aircraft),
      seats_left: Math.random() < 0.3 ? randInt(1, 6) : null,
      tags: [] as string[],
    });
  }

  flights.sort((a, b) => a.price - b.price);

  if (flights.length > 0) {
    const cheapestId = flights[0].id;
    const fastestId = [...flights].sort((a, b) => a.duration_minutes - b.duration_minutes)[0].id;
    const bestId = [...flights].sort((a, b) => {
      const s = (f: typeof flights[0]) => f.price * 0.4 + f.duration_minutes * 5 * 0.3 + f.stops * 5000 * 0.3;
      return s(a) - s(b);
    })[0].id;

    flights.forEach(f => {
      if (f.id === cheapestId) f.tags.push("Cheapest");
      if (f.id === fastestId) f.tags.push("Fastest");
      if (f.id === bestId) f.tags.push("Best");
    });
  }

  return new Response(JSON.stringify({ flights, count: flights.length, source: "fallback" }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
