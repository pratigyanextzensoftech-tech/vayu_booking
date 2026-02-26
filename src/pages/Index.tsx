import { useState, useEffect, useRef } from "react";
import Layout from "@/components/Layout";
import FlightSearchForm from "@/components/FlightSearchForm";
import { Link } from "react-router-dom";
import {
  Star, Shield, Clock, Headphones, Globe, Award, ChevronRight,
  Plane, Search, CheckCircle, CreditCard, Quote, MapPin, Users,
  ArrowRight, Sparkles, TrendingUp
} from "lucide-react";
import flightsVideo from "@/assets/hero-flights.mp4";
import baliImg from "@/assets/dest-bali.jpg";
import dubaiImg from "@/assets/dest-dubai.jpg";
import santoriniImg from "@/assets/dest-santorini.jpg";
import maldivesImg from "@/assets/dest-maldives.jpg";
import thailandImg from "@/assets/dest-thailand.jpg";
import singaporeImg from "@/assets/dest-singapore.jpg";

const featuredRoutes = [
  { from: "USA", to: "India", route: "New York → Delhi", price: "$485", img: baliImg, tag: "Most Popular", desc: "Non-stop and one-stop flights with top airlines. Flexible dates available." },
  { from: "UK", to: "India", route: "London → Mumbai", price: "£380", img: dubaiImg, tag: "Best Seller", desc: "Great connections via Middle East. Premium economy from £620." },
  { from: "Canada", to: "India", route: "Toronto → Delhi", price: "C$650", img: santoriniImg, tag: "Hot Deal", desc: "Direct flights available. Save up to 40% on round trips." },
  { from: "UAE", to: "India", route: "Dubai → Bangalore", price: "AED 850", img: maldivesImg, tag: "Value Pick", desc: "Multiple daily flights. Business class deals available." },
  { from: "Singapore", to: "India", route: "Singapore → Chennai", price: "S$280", img: singaporeImg, tag: "Weekend Deal", desc: "Short haul comfort. Budget and premium options." },
  { from: "Australia", to: "India", route: "Sydney → Hyderabad", price: "A$690", img: thailandImg, tag: "New Route", desc: "Convenient connections. Stopover packages available." },
];

const whyUs = [
  { icon: TrendingUp, title: "Affordable International & Domestic Deals", desc: "We negotiate directly with airlines to get you fares that are 20–40% lower than retail prices." },
  { icon: Search, title: "Live Fare Comparison & Instant Pricing", desc: "Compare real-time fares from 200+ airlines in one search. No hidden fees, no surprises." },
  { icon: Globe, title: "Easy Booking From Anywhere", desc: "Book flights in minutes from your phone, tablet, or computer — anytime, anywhere in the world." },
  { icon: Headphones, title: "24/7 Customer Support", desc: "Our travel experts are available round the clock to help with bookings, changes, and queries." },
];

const howItWorks = [
  { step: 1, icon: Search, title: "Search Routes & Dates", desc: "Enter your departure city, destination, and travel dates. We search hundreds of airlines instantly." },
  { step: 2, icon: TrendingUp, title: "Compare Live Fares", desc: "See real-time prices from multiple airlines side by side. Filter by stops, duration, and price." },
  { step: 3, icon: CheckCircle, title: "Book & Confirm Instantly", desc: "Select your fare, enter traveler details, and confirm. Get your e-ticket delivered to your inbox." },
];

const testimonials = [
  { name: "Rajesh Patel", location: "New York, USA", text: "Booked my family's flights to India at an unbeatable price. The support team helped me change dates without any hassle. Highly recommend!", rating: 5 },
  { name: "Sarah Thompson", location: "London, UK", text: "I've been using Vayubooking for 2 years now. Their prices are consistently lower than other booking sites. The live fare comparison is a game-changer.", rating: 5 },
  { name: "Amit Sharma", location: "Toronto, Canada", text: "Quick, easy booking process. Got a great deal on business class to Mumbai. Customer service was exceptional when I needed to add baggage.", rating: 5 },
  { name: "Priya Nair", location: "Dubai, UAE", text: "Best flight booking experience ever! Found cheap flights to Bangalore that I couldn't find anywhere else. Will definitely book again.", rating: 5 },
];

const trustStats = [
  { value: "50,000+", label: "Flights Booked" },
  { value: "200+", label: "Airlines Covered" },
  { value: "500+", label: "Destinations" },
  { value: "4.9 ★", label: "Customer Rating" },
];

export default function Home() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, []);

  return (
    <Layout
      title="Book International Flights Online | Cheap Flight Deals — Vayubooking"
      description="Search and book cheap international and domestic flights online. Compare live fares from 200+ airlines, get the best deals, and book instantly. 24/7 support."
    >
      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <video
          ref={videoRef}
          src={flightsVideo}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay muted loop playsInline
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,24,60,0.6) 0%, rgba(10,24,60,0.4) 50%, rgba(10,24,60,0.8) 100%)" }} />

        <div className="relative z-20 container-site w-full pt-28 pb-12">
          <div className="max-w-3xl mx-auto text-center mb-8 animate-fade-in-up">
            <div className="badge-teal mb-4 mx-auto w-fit">
              <Plane className="w-3.5 h-3.5" />
              <span>Trusted by 50,000+ Travelers</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
              Book International Flights
              <br />
              <span className="text-cta">Online Today</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto">
              Compare live fares from 200+ airlines. Get the best deals on cheap flights worldwide and book in minutes.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 md:p-8 shadow-lg max-w-5xl mx-auto animate-fade-in-up delay-200">
            <FlightSearchForm />
          </div>

          {/* Trust badges below search */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-8 animate-fade-in-up delay-300">
            {[
              { icon: Shield, text: "Secure Payments" },
              { icon: CheckCircle, text: "Verified Airlines" },
              { icon: Headphones, text: "24/7 Support" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-white/70 text-sm">
                <Icon className="w-4 h-4" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TRUST STATS BAR ═══════════════ */}
      <section className="bg-primary py-10">
        <div className="container-site">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {trustStats.map((s) => (
              <div key={s.label}>
                <p className="font-display text-3xl font-bold text-cta mb-1">{s.value}</p>
                <p className="text-primary-foreground/70 text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY BOOK WITH US ═══════════════ */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              Why Choose Us
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Why Book With Vayubooking?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We make international flight booking simple, affordable, and stress-free.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUs.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card rounded-2xl p-6 border border-border card-lift text-center">
                <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-bold text-foreground text-base mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURED ROUTES / DEALS ═══════════════ */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Globe className="w-3.5 h-3.5" />
              Popular Routes
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Featured Flight Deals
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Grab unbeatable fares on our most popular international routes. Prices updated daily.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredRoutes.map((route) => (
              <div key={route.route} className="bg-card rounded-2xl overflow-hidden shadow-sm card-lift border border-border">
                <div className="relative aspect-[16/9]">
                  <img src={route.img} alt={route.route} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1.5 bg-cta text-cta-foreground text-xs font-bold rounded-full">
                      {route.tag}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-bold text-foreground text-base">{route.route}</h3>
                    <span className="font-display font-bold text-primary text-lg">{route.price}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{route.desc}</p>
                  <Link
                    to="/flights"
                    className="block w-full py-2.5 rounded-xl bg-cta-gradient text-cta-foreground text-sm font-semibold text-center hover:shadow-cta transition-all duration-200"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/flights"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-200"
            >
              View All Routes
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <CheckCircle className="w-3.5 h-3.5" />
              Simple Process
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Booking your flight is as easy as 1-2-3. No complicated forms, no hidden charges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map(({ step, icon: Icon, title, desc }, i) => (
              <div key={step} className="relative text-center">
                {/* Connector line */}
                {i < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-border z-0">
                    <ArrowRight className="absolute right-0 -top-2 w-4 h-4 text-muted-foreground" />
                  </div>
                )}
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-5 shadow-md">
                    <Icon className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-cta text-cta-foreground flex items-center justify-center mx-auto -mt-9 mb-4 text-sm font-bold border-4 border-background relative z-20">
                    {step}
                  </div>
                  <h3 className="font-display font-bold text-foreground text-lg mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIALS ═══════════════ */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Star className="w-3.5 h-3.5" />
              Customer Reviews
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              What Our Travelers Say
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Thousands of happy travelers trust us for their flight bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-card rounded-2xl p-6 border border-border card-lift">
                <Quote className="w-8 h-8 text-primary/20 mb-3" />
                <p className="text-foreground text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-cta fill-cta" />
                  ))}
                </div>
                <div>
                  <p className="font-display font-bold text-foreground text-sm">{t.name}</p>
                  <p className="text-muted-foreground text-xs flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {t.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ ABOUT US ═══════════════ */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="badge-teal mb-4 w-fit">
                <Award className="w-3.5 h-3.5" />
                About Vayubooking
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                Dedicated to Finding the Best Flights at the Best Prices
              </h2>
              <p className="text-muted-foreground mb-5 leading-relaxed">
                At Vayubooking, we believe everyone deserves access to affordable air travel. Founded by a team of seasoned travel industry professionals, we've been helping travelers find the cheapest flights to destinations worldwide since 2015.
              </p>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Our proprietary fare comparison engine searches 200+ airlines in real-time, ensuring you always get the best available price. Whether you're booking a last-minute domestic flight or planning an international family trip, our expert team and smart technology work together to deliver an unmatched booking experience.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { icon: Users, label: "50,000+ Happy Customers" },
                  { icon: Globe, label: "500+ Destinations" },
                  { icon: Shield, label: "IATA Accredited Agent" },
                  { icon: Clock, label: "8+ Years Experience" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-muted">
                    <Icon className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground">{label}</span>
                  </div>
                ))}
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cta-gradient text-cta-foreground font-semibold text-sm shadow-cta hover:scale-105 transition-transform"
              >
                Learn More About Us
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img src={maldivesImg} alt="Travel the world with Vayubooking" className="w-full h-96 object-cover" />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card rounded-xl p-4 shadow-lg border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cta-gradient flex items-center justify-center">
                    <Star className="w-5 h-5 text-cta-foreground fill-cta-foreground" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-foreground">4.9/5 Rating</p>
                    <p className="text-xs text-muted-foreground">From 3,200+ reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA BANNER ═══════════════ */}
      <section className="py-16 bg-brand-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-cta blur-3xl" />
        </div>
        <div className="container-site relative text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Find Your Perfect Flight?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Search, compare, and book in minutes. Our travel experts are standing by to help you save big on your next trip.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/flights"
              className="px-8 py-4 rounded-xl font-display font-bold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:scale-105 transition-transform inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Search Flights Now
            </Link>
            <a
              href="tel:+911234567890"
              className="px-8 py-4 rounded-xl font-display font-bold text-sm border-2 border-white/40 text-white hover:bg-white/10 transition-colors inline-flex items-center gap-2"
            >
              <Headphones className="w-4 h-4" />
              Call: +91 12345 67890
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════ NEWSLETTER ═══════════════ */}
      <section className="section-pad bg-muted">
        <div className="container-site max-w-2xl text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">
            Get Exclusive Flight Deals in Your Inbox
          </h2>
          <p className="text-muted-foreground mb-6">Subscribe and be the first to know about flash sales, error fares, and special discounts.</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Your email address"
              className="form-input flex-1"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:scale-105 transition-transform whitespace-nowrap"
            >
              Subscribe Now
            </button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
