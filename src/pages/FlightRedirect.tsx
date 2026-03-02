import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const CABIN_MAP: Record<string, string> = {
  "1": "Economy",
  "2": "Premium Economy",
  "3": "Business",
  "4": "First Class",
};

const TRIP_MAP: Record<string, string> = {
  oneway: "one-way",
  "one-way": "one-way",
  roundtrip: "round",
  round: "round",
  return: "round",
};

function parseDate(raw: string): string {
  if (!raw) return "";
  // Handle formats like "09-Apr-25", "2025-04-09", "09/04/2025"
  try {
    const d = new Date(raw.replace(/-/g, " "));
    if (!isNaN(d.getTime())) {
      return d.toISOString().split("T")[0];
    }
  } catch {}
  return raw;
}

export default function FlightRedirect() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const fromIata = params.get("from_location") || params.get("from") || "";
    const toIata = params.get("to_location") || params.get("to") || "";
    const departDate = params.get("depart_date") || params.get("departure_date") || "";
    const returnDate = params.get("return_date") || "";
    const adults = parseInt(params.get("no_adult") || params.get("adults") || "1", 10) || 1;
    const children = parseInt(params.get("no_child") || params.get("children") || "0", 10) || 0;
    const infants = parseInt(params.get("no_infants") || params.get("infants") || "0", 10) || 0;
    const cabinRaw = params.get("cabin_class") || "1";
    const tripRaw = (params.get("type") || params.get("trip_type") || "oneway").toLowerCase();

    if (!fromIata || !toIata || !departDate) {
      navigate("/", { replace: true });
      return;
    }

    // Collect UTM params
    const utmParams: Record<string, string> = {};
    params.forEach((val, key) => {
      if (key.startsWith("utm_")) utmParams[key] = val;
    });

    const searchPayload = {
      from_city: fromIata,
      to_city: toIata,
      from_iata: fromIata,
      to_iata: toIata,
      departure_date: parseDate(departDate),
      return_date: returnDate ? parseDate(returnDate) : null,
      adults,
      children,
      infants,
      passengers: adults + children + infants,
      cabin_class: CABIN_MAP[cabinRaw] || cabinRaw,
      trip_type: TRIP_MAP[tripRaw] || "one-way",
      utm: Object.keys(utmParams).length > 0 ? utmParams : undefined,
      source: "direct_url",
    };

    sessionStorage.setItem("flight_search", JSON.stringify(searchPayload));
    navigate("/flight-search-loading", { replace: true });
  }, [navigate, params]);

  return null;
}
