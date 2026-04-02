import { lazy, Suspense } from "react";

const FlightSearchForm = lazy(() => import("@/components/FlightSearchForm"));

interface FlightSearchBannerProps {
  show?: boolean;
}

export default function FlightSearchBanner({ show = true }: FlightSearchBannerProps) {
  if (!show) return null;

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-[hsl(var(--primary)/0.05)] to-[hsl(var(--primary)/0.02)]">
      <div className="container-site">
        <div className="text-center mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
            Search Flights
          </h2>
          <p className="text-muted-foreground text-sm">
            Find the best deals on flights worldwide
          </p>
        </div>
        <div className="max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-lg border border-border/60">
          <Suspense
            fallback={
              <div className="h-48 bg-card animate-pulse flex items-center justify-center text-muted-foreground text-sm">
                Loading search form…
              </div>
            }
          >
            <FlightSearchForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
