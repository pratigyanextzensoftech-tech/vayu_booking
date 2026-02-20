import Layout from "@/components/Layout";
import FlightSearchForm from "@/components/FlightSearchForm";
import { Plane, Clock, Shield, ChevronRight } from "lucide-react";

const airlines = [
  { name: "IndiGo", code: "6E", routes: "Domestic" },
  { name: "Air India", code: "AI", routes: "Domestic & International" },
  { name: "SpiceJet", code: "SG", routes: "Domestic & International" },
  { name: "Emirates", code: "EK", routes: "International" },
  { name: "Singapore Airlines", code: "SQ", routes: "International" },
  { name: "Qatar Airways", code: "QR", routes: "International" },
];

const popularRoutes = [
  { from: "Delhi", to: "Mumbai", price: "₹3,499" },
  { from: "Mumbai", to: "Dubai", price: "₹12,999" },
  { from: "Delhi", to: "Singapore", price: "₹18,499" },
  { from: "Bangalore", to: "London", price: "₹42,999" },
  { from: "Chennai", to: "Bangkok", price: "₹14,999" },
  { from: "Hyderabad", to: "New York", price: "₹58,999" },
];

export default function FlightsPage() {
  return (
    <Layout
      title="Book Cheap Flights | Vayu Travels"
      description="Search and book domestic and international flights at the best prices. Compare airlines, get best deals."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site">
          <div className="text-center mb-8">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Plane className="w-3.5 h-3.5" />
              Flight Booking
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
              Book Flights at <span className="text-cta">Best Prices</span>
            </h1>
            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              Compare hundreds of airlines, find the best deals, and book in minutes.
            </p>
          </div>
          <div className="glass-card rounded-2xl p-6 md:p-8 shadow-lg max-w-5xl mx-auto">
            <FlightSearchForm />
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Popular Flight Routes</h2>
            <p className="text-muted-foreground">Frequently booked routes at great prices</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularRoutes.map((route) => (
              <div key={`${route.from}-${route.to}`} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border card-lift group cursor-pointer hover:border-primary/40">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <Plane className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">{route.from} → {route.to}</p>
                    <p className="text-xs text-muted-foreground">One way</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-primary">{route.price}</p>
                  <p className="text-xs text-muted-foreground">onwards</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Airline Partners */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Our Airline Partners</h2>
            <p className="text-muted-foreground">We work with 100+ airlines worldwide</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {airlines.map((airline) => (
              <div key={airline.code} className="bg-card rounded-xl p-4 text-center border border-border card-lift">
                <div className="w-12 h-12 rounded-xl bg-brand-gradient flex items-center justify-center mx-auto mb-3">
                  <span className="font-display font-bold text-white text-sm">{airline.code}</span>
                </div>
                <p className="font-semibold text-foreground text-sm">{airline.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{airline.routes}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flight Tips */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Clock, title: "Book Early & Save", desc: "Booking 3–6 weeks in advance typically saves 20–40% on airfares." },
              { icon: Shield, title: "Flexible Fares", desc: "Choose refundable tickets for peace of mind on uncertain travel plans." },
              { icon: Plane, title: "Baggage Included", desc: "We clearly show all baggage policies before you book, no surprises." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-6 bg-muted rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-brand-gradient flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground mb-1">{title}</h3>
                  <p className="text-muted-foreground text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
