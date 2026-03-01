import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { from_city, to_city, from_iata, to_iata, departure_date, return_date, adults, children, infants, cabin_class, trip_type } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const totalPax = (adults || 1) + (children || 0) + (infants || 0);

    const prompt = `Generate exactly 12 realistic flight search results as a JSON array for this route:
From: ${from_city} (${from_iata})
To: ${to_city} (${to_iata})
Date: ${departure_date}${return_date ? ` Return: ${return_date}` : ""}
Passengers: ${totalPax} (${adults} adults, ${children} children, ${infants} infants)
Cabin: ${cabin_class}
Trip: ${trip_type}

Requirements:
- Use REAL airline names that operate on this route (e.g. IndiGo, Air India, Emirates, Singapore Airlines, etc.)
- Generate realistic flight numbers (e.g. 6E-2145, AI-302, EK-507)
- Departure times spread across the day (early morning to late night)
- Duration should be realistic for the distance
- Mix of non-stop and 1-stop flights (more non-stop for short routes)
- For 1-stop flights, include a realistic layover airport and layover duration
- Prices in INR (₹), realistic for the route and cabin class
- Domestic routes: ₹3,000-₹15,000 for economy
- International short-haul: ₹12,000-₹35,000 for economy  
- International long-haul: ₹30,000-₹85,000 for economy
- Business class: 3-5x economy price
- First class: 5-8x economy price
- Mix of refundable and non-refundable
- Include baggage info (cabin + check-in kg)
- Vary prices slightly between airlines

Return ONLY a valid JSON array, no markdown, no explanation. Each object must have:
{
  "airline": "string",
  "airline_code": "string (2 letter IATA)",
  "flight_number": "string",
  "departure_time": "HH:MM",
  "arrival_time": "HH:MM",
  "duration": "Xh Ym",
  "stops": 0 or 1,
  "stop_airport": "string or null",
  "stop_city": "string or null",
  "layover_duration": "string or null",
  "price": number (in INR, no symbol),
  "refundable": boolean,
  "cabin_baggage": "string (e.g. 7 kg)",
  "checkin_baggage": "string (e.g. 15 kg or 23 kg)",
  "aircraft": "string (e.g. Boeing 737, Airbus A320)"
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a flight data API. Return only valid JSON arrays with no markdown formatting, no code blocks, no explanation. Just the raw JSON array." },
          { role: "user", content: prompt },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI error: ${response.status}`);
    }

    const aiData = await response.json();
    let content = aiData.choices?.[0]?.message?.content || "[]";

    // Strip markdown code blocks if present
    content = content.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim();

    let flights;
    try {
      flights = JSON.parse(content);
    } catch {
      console.error("Failed to parse AI response:", content.substring(0, 500));
      flights = [];
    }

    // Add unique IDs
    flights = flights.map((f: any, i: number) => ({
      ...f,
      id: `fl-${Date.now()}-${i}`,
    }));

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
