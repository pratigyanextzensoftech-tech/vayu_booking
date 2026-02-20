import { useState, useEffect, useRef } from "react";
import Layout from "@/components/Layout";
import FlightSearchForm from "@/components/FlightSearchForm";
import HolidayEnquiryForm from "@/components/HolidayEnquiryForm";
import { Link } from "react-router-dom";
import { Star, Shield, Clock, Headphones, Globe, Award, ChevronRight, ChevronLeft, Plane, Palmtree, Hotel, CreditCard } from "lucide-react";
import holidaysVideo from "@/assets/hero-holidays.mp4";
import flightsVideo from "@/assets/hero-flights.mp4";
import baliImg from "@/assets/dest-bali.jpg";
import dubaiImg from "@/assets/dest-dubai.jpg";
import santoriniImg from "@/assets/dest-santorini.jpg";
import maldivesImg from "@/assets/dest-maldives.jpg";
import thailandImg from "@/assets/dest-thailand.jpg";
import singaporeImg from "@/assets/dest-singapore.jpg";

const heroSlides = [
  {
    video: flightsVideo,
    label: "Best Flight Deals",
    icon: Plane,
    headline: ["Fly Anywhere,", "Any Time"],
    sub: "Best flight deals to 500+ destinations worldwide. Book now and save big.",
    tab: "flights" as const,
  },
  {
    video: holidaysVideo,
    label: "Holiday Packages",
    icon: Palmtree,
    headline: ["Dream Holidays", "Await You"],
    sub: "Curated holiday packages to paradise destinations. Flights, hotels & more included.",
    tab: "holidays" as const,
  },
];

const TABS = ["flights", "holidays", "hotels", "visa"] as const;
type Tab = typeof TABS[number];

const destinations = [
  { name: "Bali, Indonesia", img: baliImg, price: "₹45,000", tag: "Beach & Culture" },
  { name: "Dubai, UAE", img: dubaiImg, price: "₹38,000", tag: "Luxury" },
  { name: "Santorini, Greece", img: santoriniImg, price: "₹85,000", tag: "Romantic" },
  { name: "Maldives", img: maldivesImg, price: "₹1,20,000", tag: "Paradise" },
  { name: "Thailand", img: thailandImg, price: "₹32,000", tag: "Adventure" },
  { name: "Singapore", img: singaporeImg, price: "₹42,000", tag: "City Break" },
];

const packages = [
  {
    title: "Bali Honeymoon Special",
    img: baliImg,
    nights: 7,
    price: "₹85,000",
    rating: 4.9,
    reviews: 234,
    includes: ["Flights", "Hotel", "Transfers", "Breakfast"],
  },
  {
    title: "Dubai Luxury Experience",
    img: dubaiImg,
    nights: 5,
    price: "₹72,000",
    rating: 4.8,
    reviews: 189,
    includes: ["Flights", "5-Star Hotel", "City Tour", "Transfers"],
  },
  {
    title: "Maldives Overwater Retreat",
    img: maldivesImg,
    nights: 6,
    price: "₹1,45,000",
    rating: 5.0,
    reviews: 97,
    includes: ["Flights", "Resort", "All Meals", "Water Sports"],
  },
];

const trustStats = [
  { value: "50,000+", label: "Happy Travelers" },
  { value: "8 Years", label: "of Excellence" },
  { value: "200+", label: "Destinations" },
  { value: "4.9 ★", label: "Customer Rating" },
];

const whyUs = [
  { icon: Shield, title: "100% Secure Booking", desc: "Your payments and data are fully protected with bank-grade security." },
  { icon: Clock, title: "24/7 Support", desc: "Round-the-clock customer support whenever you need us." },
  { icon: Award, title: "Best Price Guarantee", desc: "We match any lower price you find, guaranteed." },
  { icon: Headphones, title: "Expert Travel Advisors", desc: "Certified travel experts with deep destination knowledge." },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("flights");
  const [currentSlide, setCurrentSlide] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 7000);
  };

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  useEffect(() => {
    setActiveTab(heroSlides[currentSlide].tab);
    videoRefs.current.forEach((v, i) => {
      if (v) {
        if (i === currentSlide) { v.currentTime = 0; v.play().catch(() => {}); }
        else v.pause();
      }
    });
  }, [currentSlide]);

  const prevSlide = () => { setCurrentSlide((p) => (p - 1 + heroSlides.length) % heroSlides.length); startTimer(); };
  const nextSlide = () => { setCurrentSlide((p) => (p + 1) % heroSlides.length); startTimer(); };
  const goToSlide = (i: number) => { setCurrentSlide(i); startTimer(); };

  return (
    <Layout
      title="Vayu Travels - Flights, Holidays, Hotels & Visa Services"
      description="Book flights, holiday packages, hotels and visa services at the best prices. Your trusted travel partner since 2015."
    >
      {/* HERO SLIDER */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Video backgrounds */}
        {heroSlides.map((slide, i) => (
          <div
            key={slide.label}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"}`}
          >
            <video
              ref={(el) => { videoRefs.current[i] = el; }}
              src={slide.video}
              className="w-full h-full object-cover"
              autoPlay={i === 0}
              muted
              loop
              playsInline
            />
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(to bottom, rgba(10,24,60,0.55) 0%, rgba(10,24,60,0.35) 55%, rgba(10,24,60,0.75) 100%)" }}
            />
          </div>
        ))}

        {/* Slide content */}
        <div className="relative z-20 container-site w-full pt-28 pb-8">
          {/* Headline */}
          <div className="max-w-3xl mx-auto text-center mb-8 animate-fade-in-up">
            <div className="badge-teal mb-4 mx-auto w-fit">
              {(() => { const Icon = heroSlides[currentSlide].icon; return <Icon className="w-3.5 h-3.5" />; })()}
              <span>{heroSlides[currentSlide].label}</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight mb-4">
              {heroSlides[currentSlide].headline[0]}
              <br />
              <span className="text-cta">{heroSlides[currentSlide].headline[1]}</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto">
              {heroSlides[currentSlide].sub}
            </p>
          </div>

          {/* Search card */}
          <div className="glass-card rounded-2xl p-6 md:p-8 shadow-lg max-w-5xl mx-auto animate-fade-in-up delay-200">
            <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
              {[
                { id: "flights", icon: Plane, label: "Flights" },
                { id: "holidays", icon: Palmtree, label: "Holidays" },
                { id: "hotels", icon: Hotel, label: "Hotels" },
                { id: "visa", icon: CreditCard, label: "Visa" },
              ].map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as Tab)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:block">{label}</span>
                </button>
              ))}
            </div>

            {activeTab === "flights" && <FlightSearchForm />}
            {activeTab === "holidays" && (
              <div>
                <p className="text-sm text-muted-foreground mb-4">Tell us your dream holiday — we'll plan it perfectly.</p>
                <HolidayEnquiryForm />
              </div>
            )}
            {activeTab === "hotels" && (
              <div className="text-center py-6">
                <Hotel className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-display font-semibold text-lg mb-2">Hotel Search Coming Soon</h3>
                <p className="text-muted-foreground text-sm mb-4">Submit an enquiry and we'll find the best hotels for you.</p>
                <Link to="/hotels" className="px-6 py-3 bg-cta-gradient text-cta-foreground rounded-xl font-semibold text-sm shadow-cta hover:scale-105 transition-transform inline-block">
                  Hotel Enquiry
                </Link>
              </div>
            )}
            {activeTab === "visa" && (
              <div className="text-center py-6">
                <CreditCard className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-display font-semibold text-lg mb-2">Visa Assistance</h3>
                <p className="text-muted-foreground text-sm mb-4">Expert visa support for 50+ countries. Fast, reliable processing.</p>
                <Link to="/visa" className="px-6 py-3 bg-cta-gradient text-cta-foreground rounded-xl font-semibold text-sm shadow-cta hover:scale-105 transition-transform inline-block">
                  Visa Enquiry
                </Link>
              </div>
            )}
          </div>

          {/* Slider controls */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={prevSlide}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition-all duration-200 border border-white/30"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2 items-center">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goToSlide(i)}
                  className={`transition-all duration-300 rounded-full ${i === currentSlide ? "w-8 h-3 bg-cta" : "w-3 h-3 bg-white/50 hover:bg-white/80"}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={nextSlide}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center text-white transition-all duration-200 border border-white/30"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Trust Stats */}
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

      {/* Popular Destinations */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Globe className="w-3.5 h-3.5" />
              Popular Destinations
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Where Do You Want to Go?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our most-loved destinations handpicked by our travel experts
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest, i) => (
              <Link
                key={dest.name}
                to="/holidays"
                className="group relative rounded-2xl overflow-hidden card-lift cursor-pointer"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="aspect-[4/3]">
                  <img
                    src={dest.img}
                    alt={dest.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="dest-card-overlay absolute inset-0" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="inline-block px-2.5 py-1 bg-cta/90 text-cta-foreground text-xs font-semibold rounded-full mb-2">
                    {dest.tag}
                  </span>
                  <h3 className="font-display font-bold text-white text-lg">{dest.name}</h3>
                  <p className="text-white/80 text-sm mt-0.5">from <span className="font-semibold text-cta">{dest.price}</span> per person</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="text-center mb-12">
            <div className="badge-teal mx-auto mb-3 w-fit">
              <Award className="w-3.5 h-3.5" />
              Featured Packages
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
              Top Holiday Packages
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Carefully curated packages for every type of traveler
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div key={pkg.title} className="bg-card rounded-2xl overflow-hidden shadow-sm card-lift">
                <div className="relative aspect-[4/3]">
                  <img src={pkg.img} alt={pkg.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1.5 bg-primary/90 text-primary-foreground text-xs font-semibold rounded-full">
                      {pkg.nights} Nights
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-cta fill-cta" />
                      <span className="text-sm font-semibold">{pkg.rating}</span>
                      <span className="text-xs text-muted-foreground">({pkg.reviews})</span>
                    </div>
                    <span className="font-display font-bold text-primary text-lg">{pkg.price}</span>
                  </div>
                  <h3 className="font-display font-bold text-foreground text-base mb-3">{pkg.title}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {pkg.includes.map((inc) => (
                      <span key={inc} className="px-2.5 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                        ✓ {inc}
                      </span>
                    ))}
                  </div>
                  <Link
                    to="/holidays"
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
              to="/holidays"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-200"
            >
              View All Packages
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="badge-teal mb-4 w-fit">
                <Shield className="w-3.5 h-3.5" />
                Why Vayu Travels?
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                Your Journey, Our Commitment
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                With over 8 years of experience, we've helped 50,000+ travelers create unforgettable memories. From flight bookings to complete holiday packages, we handle every detail.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {whyUs.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-3 p-4 rounded-xl bg-muted hover:bg-muted/80 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-foreground text-sm mb-1">{title}</h4>
                      <p className="text-muted-foreground text-xs leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img src={maldivesImg} alt="Luxury travel" className="w-full h-96 object-cover" />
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

      {/* CTA Banner */}
      <section className="py-16 bg-brand-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-cta blur-3xl" />
        </div>
        <div className="container-site relative text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Start Your Adventure?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Contact our travel experts today and get a free, personalized travel plan.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/contact"
              className="px-8 py-4 rounded-xl font-display font-bold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:scale-105 transition-transform inline-block"
            >
              Get Free Consultation
            </Link>
            <a
              href="tel:+911234567890"
              className="px-8 py-4 rounded-xl font-display font-bold text-sm border-2 border-white/40 text-white hover:bg-white/10 transition-colors inline-block"
            >
              Call: +91 12345 67890
            </a>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section-pad bg-muted">
        <div className="container-site max-w-2xl text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">
            Get Exclusive Travel Deals
          </h2>
          <p className="text-muted-foreground mb-6">Subscribe and be the first to know about our special offers and discounts.</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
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
