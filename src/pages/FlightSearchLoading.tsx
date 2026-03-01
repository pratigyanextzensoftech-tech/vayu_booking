import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plane } from "lucide-react";

const MESSAGES = [
  "Searching best fares...",
  "Checking airline availability...",
  "Comparing prices across airlines...",
  "Applying special deals & discounts...",
  "Finalizing your results...",
];

export default function FlightSearchLoading() {
  const navigate = useNavigate();
  const [msgIdx, setMsgIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const searchData = useRef<any>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("flight_search");
    if (!raw) {
      navigate("/flights", { replace: true });
      return;
    }
    searchData.current = JSON.parse(raw);
  }, [navigate]);

  // Cycle messages
  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((i) => (i + 1) % MESSAGES.length);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Progress bar
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        // Speed up at the end
        const increment = p < 60 ? 2.5 : p < 85 ? 1.5 : 0.8;
        return Math.min(p + increment, 100);
      });
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Navigate after ~4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/flight-results", { replace: true });
    }, 4000);
    return () => clearTimeout(timer);
  }, [navigate]);

  const data = searchData.current || JSON.parse(sessionStorage.getItem("flight_search") || "{}");

  return (
    <div className="min-h-screen bg-gradient-to-br from-[hsl(213,70%,36%)] via-[hsl(213,70%,44%)] to-[hsl(213,88%,55%)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg text-center">
        {/* Route summary */}
        {data.from_city && (
          <div className="mb-8 animate-fade-in">
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-3">
              <span className="text-white font-semibold text-sm">{data.from_iata || data.from_city}</span>
              <div className="flex items-center gap-1">
                <div className="w-8 h-px bg-white/50" />
                <Plane className="w-4 h-4 text-white rotate-0" />
                <div className="w-8 h-px bg-white/50" />
              </div>
              <span className="text-white font-semibold text-sm">{data.to_iata || data.to_city}</span>
            </div>
            <div className="flex items-center justify-center gap-4 mt-3 text-white/70 text-xs">
              {data.departure_date && <span>{data.departure_date}</span>}
              {data.passengers && <span>•</span>}
              {data.passengers && <span>{data.passengers} Traveller{data.passengers > 1 ? "s" : ""}</span>}
              {data.cabin_class && <span>•</span>}
              {data.cabin_class && <span>{data.cabin_class}</span>}
            </div>
          </div>
        )}

        {/* Animated plane */}
        <div className="relative h-24 mb-8 overflow-hidden">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full h-px bg-white/20 relative">
              <div
                className="absolute left-0 top-0 h-full bg-white/60 transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-100 ease-linear"
            style={{ left: `${Math.min(progress, 95)}%`, transform: `translateX(-50%) translateY(-50%)` }}
          >
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center animate-pulse">
                <Plane className="w-7 h-7 text-white" />
              </div>
              {/* Trail dots */}
              <div className="absolute right-full top-1/2 -translate-y-1/2 flex gap-1 mr-2">
                {[0.3, 0.5, 0.7].map((opacity, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"
                    style={{ opacity, animationDelay: `${i * 200}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xs mx-auto mb-6">
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-white/60 text-xs mt-2">{Math.round(progress)}%</p>
        </div>

        {/* Dynamic message */}
        <div className="h-8">
          <p
            key={msgIdx}
            className="text-white text-lg font-medium animate-fade-in"
          >
            {MESSAGES[msgIdx]}
          </p>
        </div>
      </div>
    </div>
  );
}
