import { useState, useEffect, useRef, lazy, Suspense } from "react";
import Layout from "@/components/Layout";
import FlightSearchForm from "@/components/FlightSearchForm";
import HeroSlider from "@/components/HeroSlider";
import { Link } from "react-router-dom";
import {
  Star,
  Shield,
  Clock,
  Headphones,
  Globe,
  Award,
  ChevronRight,
  Plane,
  Search,
  CheckCircle,
  Quote,
  MapPin,
  Users,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Phone,
  Zap,
  CreditCard,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
// @ts-ignore
import "swiper/css";
// @ts-ignore
import "swiper/css/pagination";
import { useIsMobile } from "@/hooks/use-mobile";

// Lazy-load destination images (below fold)
const destImages = {
  bali: () => import("@/assets/dest-bali.jpg"),
  dubai: () => import("@/assets/dest-dubai.jpg"),
  santorini: () => import("@/assets/dest-santorini.jpg"),
  maldives: () => import("@/assets/dest-maldives.jpg"),
};

const popularRoutes = [
  {
    route: "New York → Delhi",
    price: "from $485",
    tag: "Most Popular",
    desc: "Non-stop & one-stop flights with top airlines. Flexible dates available.",
  },
  {
    route: "Toronto → Mumbai",
    price: "from C$650",
    tag: "Hot Deal",
    desc: "Direct flights available. Save up to 40% on round trips.",
  },
  {
    route: "Vancouver → Delhi",
    price: "from C$590",
    tag: "Best Seller",
    desc: "Great connections via Asia. Premium economy options from C$920.",
  },
  {
    route: "Chicago → Ahmedabad",
    price: "from $520",
    tag: "Value Pick",
    desc: "Convenient one-stop connections. Business class deals available.",
  },
];

const whyUs = [
  {
    icon: TrendingUp,
    title: "Best Flight Deals",
    desc: "Fares 20–40% lower than retail. We negotiate directly with airlines globally.",
  },
  {
    icon: Shield,
    title: "Secure Booking",
    desc: "256-bit SSL encryption. Your payment & personal data is always protected.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Our travel experts are available round the clock for bookings, changes & queries.",
  },
  {
    icon: Zap,
    title: "Instant Confirmation",
    desc: "Book and get your e-ticket instantly delivered to your inbox. No waiting.",
  },
];

const howItWorks = [
  {
    step: 1,
    icon: Search,
    title: "Search Routes & Dates",
    desc: "Enter your departure, destination, and travel dates. We search hundreds of airlines.",
  },
  {
    step: 2,
    icon: TrendingUp,
    title: "Compare Live Fares",
    desc: "See real-time prices from multiple airlines. Filter by stops, duration, and price.",
  },
  {
    step: 3,
    icon: CheckCircle,
    title: "Book & Confirm Instantly",
    desc: "Select your fare, enter details, and confirm. Get your e-ticket in seconds.",
  },
];

const testimonials = [
  {
    name: "Rajesh Patel",
    location: "New York, USA",
    text: "Booked my family's flights to India at an unbeatable price. The support team helped me change dates without any hassle. Highly recommend!",
    rating: 5,
  },
  {
    name: "Sarah Thompson",
    location: "London, UK",
    text: "I've been using Vayubooking for 2 years now. Their prices are consistently lower than other booking sites. Live fare comparison is a game-changer.",
    rating: 5,
  },
  {
    name: "Amit Sharma",
    location: "Toronto, Canada",
    text: "Quick, easy booking process. Got a great deal on business class to Mumbai. Customer service was exceptional when I needed to add extra baggage.",
    rating: 5,
  },
  {
    name: "Priya Nair",
    location: "Vancouver, Canada",
    text: "Best flight booking experience ever! Found cheap flights to Delhi that I couldn't find anywhere else. Will definitely book again.",
    rating: 5,
  },
];

const trustStats = [
  { value: "50,000+", label: "Flights Booked" },
  { value: "200+", label: "Airlines Covered" },
  { value: "500+", label: "Destinations" },
  { value: "4.9 ★", label: "Customer Rating" },
];

export default function Home() {
  const isMobile = useIsMobile();

  const mobileSliderProps = {
    modules: [Pagination, Autoplay],
    pagination: { clickable: true },
    autoplay: { delay: 3500, disableOnInteraction: false },
    spaceBetween: 16,
    slidesPerView: 1.15 as number,
    centeredSlides: false,
    className: "pb-10",
  };

  return (
    <Layout
      title="Book Flights to USA & Canada | Cheap International Flight Deals — Vayubooking"
      description="Search and book cheap flights to USA & Canada online. Compare live fares from 200+ airlines, get the best deals, and book instantly. 24/7 expert support."
    >
      {/* ═══════════════ HERO WITH SLIDER ═══════════════ */}
      <section className="relative min-h-[95vh] flex items-center z-10">
        <HeroSlider />

        <div className="relative z-20 container-site w-full pt-32 pb-32">
          <div className="max-w-3xl mx-auto text-center mb-10 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-6">
              <Plane className="w-3.5 h-3.5 text-cta" />
              <span className="text-white text-sm font-semibold">Trusted by 50,000+ Travelers</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-[56px] font-extrabold text-white leading-[1.1] mb-5 drop-shadow-lg">
              Book Flights to USA & Canada
              <br />
              <span className="text-cta">at Unbeatable Prices</span>
            </h1>
            <p className="text-white/85 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
              Compare live fares from global airlines & book instantly. Best deals on international flights guaranteed.
            </p>
          </div>

          {/* Premium floating search card */}
          <div
            className="rounded-[20px]   max-w-[1100px] mx-auto animate-fade-in-up delay-200 relative z-30 overflow-visible"
            style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}
          >
            <FlightSearchForm />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 mt-8 animate-fade-in-up delay-300">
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
      <section className="bg-primary py-10 relative z-0">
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

          {isMobile ? (
            <Swiper {...mobileSliderProps}>
              {whyUs.map(({ icon: Icon, title, desc }) => (
                <SwiperSlide key={title}>
                  <div className="bg-card rounded-2xl p-6 border border-border text-center h-full">
                    <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <h3 className="font-display font-bold text-foreground text-base mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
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
          )}
        </div>
      </section>

      {/* ═══════════════ POPULAR ROUTES (USA & Canada Focus) ═══════════════ */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Globe className="w-3.5 h-3.5" />
              Popular Routes
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              USA & Canada Flight Deals
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Grab unbeatable fares on our most popular North America to India routes.
            </p>
          </div>

          {isMobile ? (
            <Swiper {...mobileSliderProps}>
              {popularRoutes.map((route) => (
                <SwiperSlide key={route.route}>
                  <div className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border h-full">
                    <div className="p-6">
                      <span className="inline-block px-3 py-1 bg-cta/15 text-cta text-xs font-bold rounded-full mb-3">
                        {route.tag}
                      </span>
                      <h3 className="font-display font-bold text-foreground text-lg mb-1">{route.route}</h3>
                      <p className="font-display font-bold text-primary text-xl mb-3">{route.price}</p>
                      <p className="text-muted-foreground text-sm leading-relaxed mb-4">{route.desc}</p>
                      <Link
                        to="/flights"
                        className="block w-full py-2.5 rounded-xl bg-cta-gradient text-cta-foreground text-sm font-semibold text-center hover:shadow-cta transition-all duration-200"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularRoutes.map((route) => (
                <div
                  key={route.route}
                  className="bg-card rounded-2xl overflow-hidden shadow-sm card-lift border border-border"
                >
                  <div className="p-6">
                    <span className="inline-block px-3 py-1 bg-cta/15 text-cta text-xs font-bold rounded-full mb-3">
                      {route.tag}
                    </span>
                    <h3 className="font-display font-bold text-foreground text-lg mb-1">{route.route}</h3>
                    <p className="font-display font-bold text-primary text-xl mb-3">{route.price}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">{route.desc}</p>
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
          )}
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
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Booking your flight is as easy as 1-2-3. No complicated forms, no hidden charges.
            </p>
          </div>

          {isMobile ? (
            <Swiper {...mobileSliderProps} slidesPerView={1.05}>
              {howItWorks.map(({ step, icon: Icon, title, desc }) => (
                <SwiperSlide key={step}>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-5 shadow-md">
                      <Icon className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-cta text-cta-foreground flex items-center justify-center mx-auto -mt-9 mb-4 text-sm font-bold border-4 border-background relative z-20">
                      {step}
                    </div>
                    <h3 className="font-display font-bold text-foreground text-lg mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">{desc}</p>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {howItWorks.map(({ step, icon: Icon, title, desc }, i) => (
                <div key={step} className="relative text-center">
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
          )}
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
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">What Our Travelers Say</h2>
          </div>

          {isMobile ? (
            <Swiper {...mobileSliderProps}>
              {testimonials.map((t) => (
                <SwiperSlide key={t.name}>
                  <div className="bg-card rounded-2xl p-6 border border-border h-full">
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
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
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
          )}
        </div>
      </section>

      {/* ═══════════════ WHY TRUST US ═══════════════ */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Shield className="w-3.5 h-3.5" />
              Why Trust Us
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Your Journey, Our Commitment
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We're committed to making your travel experience seamless, secure, and affordable.
            </p>
          </div>

          {isMobile ? (
            <Swiper {...mobileSliderProps} slidesPerView={1.15}>
              {[
                { icon: Award, title: "IATA Accredited Ticketing", desc: <>Book with confidence through our certified partner <span className="font-semibold text-cta">Sky Fly World</span>.</> },
                { icon: Users, title: "Real Human Travel Experts", desc: "Get personalized assistance from experienced travel professionals." },
                { icon: Shield, title: "Secure Payments", desc: "Your transactions are protected with industry-standard security." },
                { icon: Headphones, title: "24/7 Support", desc: "We're available anytime to assist you with your travel needs." },
                { icon: CreditCard, title: "Transparent Pricing", desc: "No hidden charges – what you see is what you pay." },
                { icon: Globe, title: "Trusted Partner for USA–India Routes", desc: "Specializing in reliable and affordable USA–India travel solutions." },
                { icon: Sparkles, title: "Powered by Sky Fly World (Since 2022)", desc: <>Backed by <span className="font-semibold text-cta">Sky Fly World</span>, a trusted travel brand with proven expertise.</> },
              ].map(({ icon: Icon, title, desc }) => (
                <SwiperSlide key={title}>
                  <div className="bg-card rounded-2xl p-6 border border-border text-center h-full">
                    <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <h3 className="font-display font-bold text-foreground text-base mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Award, title: "IATA Accredited Ticketing", desc: <>Book with confidence through our certified partner <span className="font-semibold text-cta">Sky Fly World</span>.</> },
                { icon: Users, title: "Real Human Travel Experts", desc: "Get personalized assistance from experienced travel professionals." },
                { icon: Shield, title: "Secure Payments", desc: "Your transactions are protected with industry-standard security." },
                { icon: Headphones, title: "24/7 Support", desc: "We're available anytime to assist you with your travel needs." },
                { icon: CreditCard, title: "Transparent Pricing", desc: "No hidden charges – what you see is what you pay." },
                { icon: Globe, title: "Trusted Partner for USA–India Routes", desc: "Specializing in reliable and affordable USA–India travel solutions." },
                { icon: Sparkles, title: "Powered by Sky Fly World (Since 2022)", desc: <>Backed by <span className="font-semibold text-cta">Sky Fly World</span>, a trusted travel brand with proven expertise.</> },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-card rounded-2xl p-6 border border-border card-lift text-center animate-fade-in">
                  <div className="w-14 h-14 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-display font-bold text-foreground text-base mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════ CTA BANNER ═══════════════ */}
      <section className="py-16 bg-brand-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-card blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-cta blur-3xl" />
        </div>
        <div className="container-site relative text-center">
          <Phone className="w-12 h-12 text-cta mx-auto mb-4" />
          <h2 className="font-display text-3xl md:text-4xl font-bold text-card mb-4">Need Help Booking?</h2>
          <p className="text-card/80 text-lg mb-8 max-w-2xl mx-auto">
            Our Travel Experts Are Available 24/7. Call us for personalized fare quotes and group bookings.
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
              className="px-8 py-4 rounded-xl font-display font-bold text-sm border-2 border-card/40 text-card hover:bg-card/10 transition-colors inline-flex items-center gap-2"
            >
              <Headphones className="w-4 h-4" />
              Call: +1 888-269-9567
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
