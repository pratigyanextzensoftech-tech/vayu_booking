import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Airport {
  id: number;
  airport_name: string;
  city_name: string;
  country_name: string;
  iata_code: string;
  icao_code: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
}

export function useAirportSearch(query: string, enabled: boolean = true) {
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const search = useCallback(async (q: string) => {
    if (q.length < 1) {
      setResults([]);
      return;
    }

    // Cancel previous request
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("search_airports", {
        search_query: q,
        result_limit: 15,
      });

      if (error) throw error;
      setResults((data as Airport[]) || []);
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("Airport search error:", err);
        setResults([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 1) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(() => {
      search(query);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, enabled, search]);

  return { results, loading };
}
