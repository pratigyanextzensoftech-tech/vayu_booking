import { useState, useRef, useEffect, useCallback } from "react";
import { Plane, MapPin } from "lucide-react";
import airports, { type Airport } from "@/data/airports";

interface AirportAutocompleteProps {
  value: string;
  onChange: (value: string, airport?: Airport) => void;
  placeholder?: string;
  icon?: "departure" | "arrival";
  hasError?: boolean;
  compact?: boolean;
}

export default function AirportAutocomplete({
  value,
  onChange,
  placeholder = "Search airport or city",
  icon = "departure",
  hasError = false,
  compact = false,
}: AirportAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Sync external value changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  const filtered = query.length >= 1
    ? airports.filter((a) => {
        const q = query.toLowerCase();
        return (
          a.iata.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
        );
      }).slice(0, 8)
    : [];

  const handleSelect = useCallback((airport: Airport) => {
    const display = `${airport.city} (${airport.iata})`;
    setQuery(display);
    onChange(display, airport);
    setOpen(false);
    setActiveIdx(-1);
  }, [onChange]);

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
          onChange(e.target.value);
          setOpen(true);
          setActiveIdx(-1);
        }}
        onFocus={() => { if (query.length >= 1) setOpen(true); }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`${compact ? "w-full border-0 rounded-none bg-transparent px-3 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0" : "form-input"} pl-10 ${hasError ? "border-destructive" : ""}`}
        autoComplete="off"
      />

      {open && filtered.length > 0 && (
        <ul
          ref={listRef}
          className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto py-1"
        >
          {filtered.map((airport, i) => (
            <li
              key={airport.iata}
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
                    {highlightMatch(airport.city)}, {airport.country}
                  </span>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded flex-shrink-0">
                    {airport.iata}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{highlightMatch(airport.name)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
