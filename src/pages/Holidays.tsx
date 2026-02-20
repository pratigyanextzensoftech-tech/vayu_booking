import { useState } from "react";
import Layout from "@/components/Layout";
import HolidayEnquiryForm from "@/components/HolidayEnquiryForm";
import { Star, MapPin, Clock, Users, Filter } from "lucide-react";
import baliImg from "@/assets/dest-bali.jpg";
import dubaiImg from "@/assets/dest-dubai.jpg";
import santoriniImg from "@/assets/dest-santorini.jpg";
import maldivesImg from "@/assets/dest-maldives.jpg";
import thailandImg from "@/assets/dest-thailand.jpg";
import singaporeImg from "@/assets/dest-singapore.jpg";

const allPackages = [
  { id: 1, title: "Bali Honeymoon Special", img: baliImg, dest: "Bali, Indonesia", nights: 7, price: "₹85,000", rating: 4.9, reviews: 234, category: "honeymoon", includes: ["Flights", "5-Star Hotel", "Transfers", "Daily Breakfast"] },
  { id: 2, title: "Dubai Luxury Experience", img: dubaiImg, dest: "Dubai, UAE", nights: 5, price: "₹72,000", rating: 4.8, reviews: 189, category: "luxury", includes: ["Flights", "5-Star Hotel", "City Tour", "Desert Safari"] },
  { id: 3, title: "Maldives Overwater Retreat", img: maldivesImg, dest: "Maldives", nights: 6, price: "₹1,45,000", rating: 5.0, reviews: 97, category: "luxury", includes: ["Flights", "Water Villa", "All Meals", "Water Sports"] },
  { id: 4, title: "Santorini Romance", img: santoriniImg, dest: "Santorini, Greece", nights: 8, price: "₹1,20,000", rating: 4.9, reviews: 142, category: "honeymoon", includes: ["Flights", "Boutique Hotel", "Wine Tasting", "Sunset Cruise"] },
  { id: 5, title: "Thailand Adventure", img: thailandImg, dest: "Thailand", nights: 7, price: "₹45,000", rating: 4.7, reviews: 312, category: "adventure", includes: ["Flights", "Hotel", "Island Hopping", "Cooking Class"] },
  { id: 6, title: "Singapore City Break", img: singaporeImg, dest: "Singapore", nights: 4, price: "₹55,000", rating: 4.8, reviews: 208, category: "city", includes: ["Flights", "Hotel", "Universal Studios", "Gardens"] },
];

const categories = [
  { id: "all", label: "All Packages" },
  { id: "honeymoon", label: "Honeymoon" },
  { id: "luxury", label: "Luxury" },
  { id: "adventure", label: "Adventure" },
  { id: "city", label: "City Breaks" },
];

export default function HolidaysPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filtered = activeFilter === "all"
    ? allPackages
    : allPackages.filter((p) => p.category === activeFilter);

  return (
    <Layout
      title="Holiday Packages | Vayu Travels"
      description="Explore curated holiday packages to top destinations. Honeymoon, luxury, adventure and family tours. Best prices guaranteed."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <div className="badge-teal mx-auto mb-3 w-fit">
            <MapPin className="w-3.5 h-3.5" />
            Holiday Packages
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Dream Holidays, <span className="text-cta">Perfectly Planned</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Choose from 200+ curated packages with flights, hotel, transfers, and experiences included.
          </p>
        </div>
      </section>

      {/* Packages */}
      <section className="section-pad bg-background">
        <div className="container-site">
          {/* Filters */}
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveFilter(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeFilter === cat.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <div key={pkg.id} className="bg-card rounded-2xl overflow-hidden shadow-sm card-lift border border-border">
                <div className="relative aspect-[4/3]">
                  <img src={pkg.img} alt={pkg.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-3 py-1.5 bg-primary/90 text-primary-foreground text-xs font-semibold rounded-full">
                      {pkg.nights} Nights
                    </span>
                    <span className="px-3 py-1.5 bg-cta/90 text-cta-foreground text-xs font-semibold rounded-full capitalize">
                      {pkg.category}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{pkg.dest}</span>
                  </div>
                  <h3 className="font-display font-bold text-foreground text-lg mb-2">{pkg.title}</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-cta fill-cta" />
                      <span className="text-sm font-semibold">{pkg.rating}</span>
                      <span className="text-xs text-muted-foreground">({pkg.reviews} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs">{pkg.nights} nights</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {pkg.includes.map((inc) => (
                      <span key={inc} className="px-2.5 py-1 bg-muted text-muted-foreground text-xs rounded-full">
                        ✓ {inc}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <p className="font-display font-bold text-primary text-xl">{pkg.price}</p>
                      <p className="text-xs text-muted-foreground">per person</p>
                    </div>
                    <button
                      onClick={() => document.getElementById("enquiry-form")?.scrollIntoView({ behavior: "smooth" })}
                      className="px-5 py-2.5 rounded-xl bg-cta-gradient text-cta-foreground text-sm font-semibold shadow-cta hover:shadow-lg hover:scale-105 transition-all duration-200"
                    >
                      Enquire Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry Form */}
      <section id="enquiry-form" className="section-pad bg-muted">
        <div className="container-site max-w-3xl">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Plan Your Holiday
            </h2>
            <p className="text-muted-foreground">Fill in your details and our experts will design your perfect trip</p>
          </div>
          <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
            <HolidayEnquiryForm />
          </div>
        </div>
      </section>
    </Layout>
  );
}
