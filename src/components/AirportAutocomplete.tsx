import { useState, useRef, useEffect, useCallback } from "react";
import { Plane, MapPin, Loader2 } from "lucide-react";
import { useAirportSearch, type Airport } from "@/hooks/useAirportSearch";

interface AirportAutocompleteProps {
  value: string;
  onChange: (value: string, airport?: Airport) => void;
  placeholder?: string;
  icon?: "departure" | "arrival";
  hasError?: boolean;
  compact?: boolean;
  /** IATA code of the "other" field to prevent same selection */
  excludeIata?: string;
}

export type { Airport };

export default function AirportAutocomplete({
  value,
  onChange,
  placeholder = "Search airport or city",
  icon = "departure",
  hasError = false,
  compact = false,
  excludeIata,
}: AirportAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [isSelected, setIsSelected] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Only search when dropdown is open and user is typing (not after selection)
  const { results, loading } = useAirportSearch(query, open && !isSelected);

  // Filter out the excluded airport
  const filtered = excludeIata
    ? results.filter((a) => a.iata_code !== excludeIata)
    : results;

  // Sync external value changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  const handleSelect = useCallback(
    (airport: Airport) => {
      const display = `${airport.city_name} (${airport.iata_code})`;
      setQuery(display);
      setIsSelected(true);
      onChange(display, airport);
      setOpen(false);
      setActiveIdx(-1);
    },
    [onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      handleSelect(filtered[activeIdx]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  // Scroll active item into view
  useEffect(() => {
    if (activeIdx >= 0 && listRef.current) {
      const el = listRef.current.children[activeIdx] as HTMLElement;
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIdx]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const highlightMatch = (text: string) => {
    if (!query || query.length < 1) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span className="font-bold text-primary">{text.slice(idx, idx + query.length)}</span>
        {text.slice(idx + query.length)}
      </>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <Plane
        className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10 ${
          icon === "departure" ? "rotate-45" : ""
        }`}
      />
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsSelected(false);
          onChange(e.target.value);
          setOpen(true);
          setActiveIdx(-1);
        }}
        onFocus={() => {
          if (query.length >= 1 && !isSelected) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`${
          compact
            ? "w-full border-0 rounded-none bg-transparent px-3 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
            : "form-input"
        } pl-10 ${hasError ? "border-destructive" : ""}`}
        autoComplete="off"
      />

      {open && (filtered.length > 0 || loading) && (
        <ul
          ref={listRef}
          className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-[9999] max-h-[300px] overflow-y-auto py-1"
        >
          {loading && filtered.length === 0 && (
            <li className="flex items-center justify-center gap-2 px-4 py-3 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching airports...
            </li>
          )}
          {filtered.map((airport, i) => (
            <li
              key={airport.iata_code}
              onMouseDown={() => handleSelect(airport)}
              onMouseEnter={() => setActiveIdx(i)}
              className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
                i === activeIdx ? "bg-primary/10" : "hover:bg-muted"
              }`}
            >
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground truncate">
                    {highlightMatch(airport.city_name)}, {airport.country_name}
                  </span>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded flex-shrink-0">
                    {airport.iata_code}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {highlightMatch(airport.airport_name)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
