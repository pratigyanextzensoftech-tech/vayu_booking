import { useEffect, useRef, useCallback } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import { Calendar } from "lucide-react";

interface FlatpickrInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minDate?: string | Date;
  maxDate?: string | Date;
  className?: string;
  hasError?: boolean;
  disabled?: boolean;
  compact?: boolean;
  mode?: "single" | "range";
}

export default function FlatpickrInput({
  value,
  onChange,
  placeholder = "Select date",
  minDate,
  maxDate,
  className = "",
  hasError = false,
  disabled = false,
  compact = false,
  mode = "single",
}: FlatpickrInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fpRef = useRef<flatpickr.Instance | null>(null);
  const onChangeRef = useRef(onChange);

  // Keep onChange ref current to avoid stale closures in flatpickr
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!inputRef.current) return;

    fpRef.current = flatpickr(inputRef.current, {
      dateFormat: "Y-m-d",
      altInput: true,
      altFormat: mode === "range" ? "d M Y" : "D, d M Y",
      minDate: minDate ?? "today",
      maxDate,
      mode,
      showMonths: mode === "range" ? 2 : 1,
      disableMobile: true,
      onChange: (dates) => {
        if (mode === "range" && dates.length === 2) {
          const fmt = (d: Date) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            const dd = String(d.getDate()).padStart(2, "0");
            return `${y}-${m}-${dd}`;
          };
          onChangeRef.current(`${fmt(dates[0])} to ${fmt(dates[1])}`);
        } else if (mode === "single" && dates[0]) {
          const date = dates[0];
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, "0");
          const d = String(date.getDate()).padStart(2, "0");
          onChangeRef.current(`${y}-${m}-${d}`);
        }
      },
    });

    return () => {
      fpRef.current?.destroy();
    };
  }, [mode]);

  // Sync external value changes
  useEffect(() => {
    if (fpRef.current) {
      if (value) {
        if (mode === "range" && value.includes(" to ")) {
          const [start, end] = value.split(" to ");
          fpRef.current.setDate([start, end], false);
        } else if (mode === "single") {
          fpRef.current.setDate(value, false);
        }
      } else {
        fpRef.current.clear();
      }
    }
  }, [value]);

  // Update minDate dynamically
  useEffect(() => {
    if (fpRef.current && minDate !== undefined) {
      fpRef.current.set("minDate", minDate || "today");
      if (fpRef.current.selectedDates[0] && minDate) {
        const min = new Date(minDate);
        if (fpRef.current.selectedDates[0] < min) {
          fpRef.current.clear();
          onChange("");
        }
      }
    }
  }, [minDate]);

  return (
    <div className="relative">
      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        disabled={disabled}
        className={`${compact ? "w-full border-0 rounded-none bg-transparent px-0 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0" : "form-input"} pl-10 cursor-pointer ${hasError ? "border-destructive" : ""} ${className}`}
        readOnly
      />
    </div>
  );
}
