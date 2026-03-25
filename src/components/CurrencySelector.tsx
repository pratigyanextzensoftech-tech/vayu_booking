import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChevronDown } from "lucide-react";

type Currency = { currency_code: string; currency_name: string; symbol: string; rate_to_inr: number };

export function useCurrency() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [selected, setSelected] = useState<string>(localStorage.getItem("vb_currency") || "INR");

  useEffect(() => {
    supabase.from("currency_rates").select("*").eq("is_active", true).then(({ data }) => {
      if (data) setCurrencies(data as any);
    });
  }, []);

  const selectCurrency = (code: string) => {
    setSelected(code);
    localStorage.setItem("vb_currency", code);
    window.dispatchEvent(new CustomEvent("currency-change", { detail: code }));
  };

  const current = currencies.find(c => c.currency_code === selected) || { currency_code: "INR", symbol: "₹", rate_to_inr: 1, currency_name: "Indian Rupee" };

  const convert = (amountInINR: number) => {
    if (current.rate_to_inr === 0 || current.rate_to_inr === 1) return amountInINR;
    return Math.round(amountInINR / current.rate_to_inr);
  };

  const formatPrice = (amountInINR: number) => `${current.symbol}${convert(amountInINR).toLocaleString()}`;

  return { currencies, selected, selectCurrency, current, convert, formatPrice };
}

export default function CurrencySelector() {
  const { currencies, selected, selectCurrency } = useCurrency();
  const [open, setOpen] = useState(false);

  const current = currencies.find(c => c.currency_code === selected);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors"
      >
        <span>{current?.symbol || "₹"}</span>
        <span className="hidden sm:inline">{selected}</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-xl shadow-lg z-50 py-1">
            {currencies.map(c => (
              <button
                key={c.currency_code}
                onClick={() => { selectCurrency(c.currency_code); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-muted transition-colors ${c.currency_code === selected ? "bg-primary/10 text-primary font-semibold" : "text-foreground"}`}
              >
                <span className="w-6 text-center font-medium">{c.symbol}</span>
                <span>{c.currency_name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
