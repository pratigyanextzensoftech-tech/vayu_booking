import { useEffect, useRef } from "react";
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
}: FlatpickrInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fpRef = useRef<flatpickr.Instance | null>(null);

  useEffect(() => {
    if (!inputRef.current) return;

    fpRef.current = flatpickr(inputRef.current, {
      dateFormat: "Y-m-d",
      altInput: true,
      altFormat: "D, d M Y",
      minDate: minDate ?? "today",
      maxDate,
      disableMobile: true,
      onChange: ([date]) => {
        if (date) {
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, "0");
          const d = String(date.getDate()).padStart(2, "0");
          onChange(`${y}-${m}-${d}`);
        }
      },
    });

    return () => {
      fpRef.current?.destroy();
    };
  }, []);

  // Sync external value changes (e.g. reset)
  useEffect(() => {
    if (fpRef.current) {
      if (value) fpRef.current.setDate(value, false);
      else fpRef.current.clear();
    }
  }, [value]);

  // Update minDate dynamically (for Return date linked to Departure)
  useEffect(() => {
    if (fpRef.current && minDate !== undefined) {
      fpRef.current.set("minDate", minDate || "today");
      // If current value is before new minDate, clear it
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
