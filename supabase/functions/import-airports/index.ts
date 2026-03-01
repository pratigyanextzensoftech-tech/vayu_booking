import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { csv_url } = await req.json();
    if (!csv_url) {
      return new Response(JSON.stringify({ error: "csv_url required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch CSV
    const csvResp = await fetch(csv_url);
    const csvText = await csvResp.text();
    const lines = csvText.split("\n");

    // Parse header
    const header = parseCSVLine(lines[0]);
    const colIdx: Record<string, number> = {};
    header.forEach((h, i) => (colIdx[h.replace(/"/g, "").trim()] = i));

    const nameIdx = colIdx["name"];
    const latIdx = colIdx["latitude_deg"];
    const lonIdx = colIdx["longitude_deg"];
    const countryIdx = colIdx["iso_country"];
    const regionIdx = colIdx["iso_region"];
    const municipalityIdx = colIdx["municipality"];
    const typeIdx = colIdx["type"];
    const scheduledIdx = colIdx["scheduled_service"];
    const icaoIdx = colIdx["icao_code"];
    const iataIdx = colIdx["iata_code"];

    // Get existing IATA codes
    const { data: existing } = await supabase
      .from("airports")
      .select("iata_code");
    const existingSet = new Set((existing || []).map((a: any) => a.iata_code));

    // Country code to name mapping (common ones)
    const countryMap: Record<string, string> = {
      US: "United States", CA: "Canada", GB: "United Kingdom", IN: "India",
      AE: "United Arab Emirates", QA: "Qatar", SA: "Saudi Arabia", BH: "Bahrain",
      OM: "Oman", KW: "Kuwait", SG: "Singapore", TH: "Thailand", MY: "Malaysia",
      ID: "Indonesia", PH: "Philippines", VN: "Vietnam", KH: "Cambodia",
      HK: "Hong Kong", JP: "Japan", KR: "South Korea", CN: "China", TW: "Taiwan",
      LK: "Sri Lanka", NP: "Nepal", BD: "Bangladesh", PK: "Pakistan", MV: "Maldives",
      FR: "France", DE: "Germany", NL: "Netherlands", CH: "Switzerland",
      IT: "Italy", ES: "Spain", TR: "Turkey", AT: "Austria", DK: "Denmark",
      NO: "Norway", SE: "Sweden", FI: "Finland", PT: "Portugal", GR: "Greece",
      IE: "Ireland", BE: "Belgium", PL: "Poland", CZ: "Czech Republic",
      HU: "Hungary", RO: "Romania", BG: "Bulgaria", HR: "Croatia",
      RS: "Serbia", UA: "Ukraine", RU: "Russia", IS: "Iceland",
      AU: "Australia", NZ: "New Zealand", FJ: "Fiji",
      ZA: "South Africa", KE: "Kenya", EG: "Egypt", MA: "Morocco",
      ET: "Ethiopia", NG: "Nigeria", TZ: "Tanzania", GH: "Ghana",
      BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile",
      CO: "Colombia", PE: "Peru", EC: "Ecuador", VE: "Venezuela",
      PA: "Panama", CR: "Costa Rica", CU: "Cuba", JM: "Jamaica",
      DO: "Dominican Republic", BB: "Barbados", TT: "Trinidad and Tobago",
      BS: "Bahamas", MT: "Malta", CY: "Cyprus", LU: "Luxembourg",
      EE: "Estonia", LV: "Latvia", LT: "Lithuania", SI: "Slovenia",
      SK: "Slovakia", MU: "Mauritius", SC: "Seychelles", IL: "Israel",
      JO: "Jordan", LB: "Lebanon", IQ: "Iraq", IR: "Iran",
      AF: "Afghanistan", MM: "Myanmar", LA: "Laos", MN: "Mongolia",
      UZ: "Uzbekistan", KZ: "Kazakhstan", GE: "Georgia", AM: "Armenia",
      AZ: "Azerbaijan", BY: "Belarus", MD: "Moldova", AL: "Albania",
      MK: "North Macedonia", ME: "Montenegro", BA: "Bosnia and Herzegovina",
      XK: "Kosovo", LY: "Libya", TN: "Tunisia", DZ: "Algeria",
      SN: "Senegal", CI: "Ivory Coast", CM: "Cameroon", AO: "Angola",
      MZ: "Mozambique", ZW: "Zimbabwe", ZM: "Zambia", BW: "Botswana",
      NA: "Namibia", UG: "Uganda", RW: "Rwanda", MG: "Madagascar",
      SD: "Sudan", SO: "Somalia", DJ: "Djibouti", ER: "Eritrea",
      MW: "Malawi", GA: "Gabon", CG: "Congo", CD: "DR Congo",
      BJ: "Benin", TG: "Togo", BF: "Burkina Faso", NE: "Niger",
      ML: "Mali", MR: "Mauritania", TD: "Chad", CF: "Central African Republic",
      GQ: "Equatorial Guinea", ST: "São Tomé and Príncipe", CV: "Cape Verde",
      GW: "Guinea-Bissau", GN: "Guinea", SL: "Sierra Leone", LR: "Liberia",
      GM: "Gambia", KM: "Comoros", LS: "Lesotho", SZ: "Eswatini",
      SB: "Solomon Islands", TO: "Tonga", WS: "Samoa", VU: "Vanuatu",
      PG: "Papua New Guinea", NC: "New Caledonia", PF: "French Polynesia",
      GU: "Guam", AS: "American Samoa", FM: "Micronesia", MH: "Marshall Islands",
      PW: "Palau", KI: "Kiribati", NR: "Nauru", TV: "Tuvalu",
      BN: "Brunei", TL: "Timor-Leste", BT: "Bhutan",
      UY: "Uruguay", PY: "Paraguay", BO: "Bolivia", GY: "Guyana",
      SR: "Suriname", GF: "French Guiana", BZ: "Belize", GT: "Guatemala",
      HN: "Honduras", SV: "El Salvador", NI: "Nicaragua", HT: "Haiti",
      PR: "Puerto Rico", VI: "US Virgin Islands", KY: "Cayman Islands",
      TC: "Turks and Caicos", BM: "Bermuda", AG: "Antigua and Barbuda",
      DM: "Dominica", GD: "Grenada", KN: "Saint Kitts and Nevis",
      LC: "Saint Lucia", VC: "Saint Vincent and the Grenadines",
      AW: "Aruba", CW: "Curaçao", SX: "Sint Maarten",
      MO: "Macau", KP: "North Korea",
    };

    const airports: any[] = [];
    let skipped = 0;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = parseCSVLine(line);
      const iata = clean(cols[iataIdx]);
      const type = clean(cols[typeIdx]);

      // Only include airports with IATA codes, large/medium/small airports
      if (!iata || iata.length < 2 || iata.length > 4) continue;
      if (!["large_airport", "medium_airport", "small_airport"].includes(type)) continue;

      // Skip already in DB
      if (existingSet.has(iata)) {
        skipped++;
        continue;
      }

      const countryCode = clean(cols[countryIdx]);
      const countryName = countryMap[countryCode] || countryCode;
      const municipality = clean(cols[municipalityIdx]);
      const airportName = clean(cols[nameIdx]);
      const lat = parseFloat(cols[latIdx]) || null;
      const lon = parseFloat(cols[lonIdx]) || null;
      const icao = clean(cols[icaoIdx]) || null;

      airports.push({
        airport_name: airportName,
        city_name: municipality || airportName.split(" ")[0],
        country_name: countryName,
        iata_code: iata,
        icao_code: icao,
        latitude: lat,
        longitude: lon,
        timezone: null,
        status: 1,
      });

      existingSet.add(iata); // prevent duplicates within CSV
    }

    // Batch insert in chunks of 500
    let inserted = 0;
    const chunkSize = 500;
    const errors: string[] = [];

    for (let i = 0; i < airports.length; i += chunkSize) {
      const chunk = airports.slice(i, i + chunkSize);
      const { error } = await supabase.from("airports").insert(chunk);
      if (error) {
        errors.push(`Chunk ${i}-${i + chunk.length}: ${error.message}`);
      } else {
        inserted += chunk.length;
      }
    }

    return new Response(
      JSON.stringify({
        total_csv_lines: lines.length - 1,
        already_existed: skipped,
        inserted,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function clean(val: string | undefined): string {
  if (!val) return "";
  return val.replace(/^"|"$/g, "").trim();
}
