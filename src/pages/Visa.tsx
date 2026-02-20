import Layout from "@/components/Layout";
import VisaEnquiryForm from "@/components/VisaEnquiryForm";
import { CreditCard, CheckCircle, Clock, FileText, Globe } from "lucide-react";

const countries = [
  { name: "United Arab Emirates", flag: "🇦🇪", type: "Tourist", duration: "30–90 days", processing: "3–5 days" },
  { name: "United States", flag: "🇺🇸", type: "Tourist (B2)", duration: "Up to 10 years", processing: "15–60 days" },
  { name: "United Kingdom", flag: "🇬🇧", type: "Standard Visitor", duration: "Up to 6 months", processing: "3–6 weeks" },
  { name: "Schengen Zone", flag: "🇪🇺", type: "Schengen Visa", duration: "90 days/180 days", processing: "15 days" },
  { name: "Singapore", flag: "🇸🇬", type: "Tourist", duration: "30 days", processing: "1–3 days" },
  { name: "Thailand", flag: "🇹🇭", type: "Tourist on Arrival", duration: "30 days", processing: "On arrival" },
  { name: "Malaysia", flag: "🇲🇾", type: "e-NTL / Tourist", duration: "30 days", processing: "1–2 days" },
  { name: "Japan", flag: "🇯🇵", type: "Tourist", duration: "15–90 days", processing: "5 business days" },
  { name: "Australia", flag: "🇦🇺", type: "eVisitor/ETA", duration: "Up to 3 months", processing: "1–7 days" },
  { name: "Canada", flag: "🇨🇦", type: "Visitor Visa", duration: "Up to 6 months", processing: "2–3 weeks" },
  { name: "South Korea", flag: "🇰🇷", type: "Tourist", duration: "30–90 days", processing: "3–5 days" },
  { name: "New Zealand", flag: "🇳🇿", type: "NZeTA", duration: "Up to 3 months", processing: "72 hours" },
];

const steps = [
  { step: 1, title: "Submit Enquiry", desc: "Fill our visa enquiry form with your travel details and nationality." },
  { step: 2, title: "Document Checklist", desc: "Our visa experts will send you a complete document checklist." },
  { step: 3, title: "Document Collection", desc: "Upload or submit your documents through our secure portal." },
  { step: 4, title: "Application Filed", desc: "We file your application and track it on your behalf." },
  { step: 5, title: "Visa Delivered", desc: "Receive your visa digitally or via courier. You're ready to go!" },
];

export default function VisaPage() {
  return (
    <Layout
      title="Visa Services | Vayu Travels"
      description="Expert visa assistance for 50+ countries. Tourist, business, student visas with fast processing and guaranteed results."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <div className="badge-teal mx-auto mb-3 w-fit">
            <CreditCard className="w-3.5 h-3.5" />
            Visa Services
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Hassle-Free <span className="text-cta">Visa Assistance</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Expert visa processing for 50+ countries. Tourist, business, and student visas with fast turnaround.
          </p>
        </div>
      </section>

      {/* Why trust us */}
      <section className="py-10 bg-background border-b border-border">
        <div className="container-site">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: "50+ Countries", sub: "We cover" },
              { label: "98% Success", sub: "Approval rate" },
              { label: "24 Hrs", sub: "Response time" },
              { label: "10,000+", sub: "Visas processed" },
            ].map((s) => (
              <div key={s.label} className="p-4">
                <p className="font-display text-2xl font-bold text-primary mb-1">{s.label}</p>
                <p className="text-muted-foreground text-sm">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Country Listing */}
      <section className="section-pad bg-muted">
        <div className="container-site">
          <div className="mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Popular Visa Destinations</h2>
            <p className="text-muted-foreground">Select your destination to get visa requirements and processing details</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {countries.map((country) => (
              <div key={country.name} className="bg-card rounded-xl p-5 border border-border card-lift">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{country.flag}</span>
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{country.name}</h3>
                    <span className="text-xs text-muted-foreground">{country.type}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Processing</span>
                    <span className="font-medium text-foreground">{country.processing}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Stay</span>
                    <span className="font-medium text-foreground">{country.duration}</span>
                  </div>
                </div>
                <button
                  onClick={() => document.getElementById("visa-form")?.scrollIntoView({ behavior: "smooth" })}
                  className="mt-4 w-full py-2 rounded-lg bg-muted border border-border text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200"
                >
                  Apply Now →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">How It Works</h2>
            <p className="text-muted-foreground">Simple 5-step visa process</p>
          </div>
          <div className="relative">
            <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-border z-0" />
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
              {steps.map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4 shadow-md">
                    <span className="font-display font-bold text-white text-xl">{s.step}</span>
                  </div>
                  <h4 className="font-display font-semibold text-foreground mb-1">{s.title}</h4>
                  <p className="text-muted-foreground text-xs leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Enquiry Form */}
      <section id="visa-form" className="section-pad bg-muted">
        <div className="container-site max-w-3xl">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Apply for Your Visa</h2>
            <p className="text-muted-foreground">Submit your enquiry and we'll guide you through the entire process</p>
          </div>
          <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
            <VisaEnquiryForm />
          </div>
        </div>
      </section>
    </Layout>
  );
}
