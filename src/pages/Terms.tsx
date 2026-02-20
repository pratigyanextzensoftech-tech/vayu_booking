import Layout from "@/components/Layout";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <h2 className="font-display text-xl font-bold text-foreground mb-3">{title}</h2>
    <div className="text-muted-foreground space-y-3 text-sm leading-relaxed">{children}</div>
  </div>
);

export default function TermsPage() {
  return (
    <Layout title="Terms & Conditions | Vayu Travels" description="Terms and conditions of Vayu Travels.">
      <section className="bg-brand-gradient pt-28 pb-12">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white">Terms & Conditions</h1>
          <p className="text-white/70 mt-2 text-sm">Last updated: February 2026</p>
        </div>
      </section>
      <section className="section-pad bg-background">
        <div className="container-site max-w-3xl">
          <Section title="1. Acceptance of Terms">
            <p>By using Vayu Travels services, you agree to these Terms & Conditions. If you do not agree, please do not use our services.</p>
          </Section>
          <Section title="2. Booking & Payment">
            <p>All bookings are subject to availability. Prices quoted are valid at the time of booking and may change. Full payment or deposit is required to confirm a booking.</p>
          </Section>
          <Section title="3. Traveler Responsibilities">
            <p>Travelers are responsible for ensuring valid passports, visas, and travel documents. Vayu Travels is not liable for denied boarding due to incomplete documentation.</p>
          </Section>
          <Section title="4. Travel Insurance">
            <p>We strongly recommend travel insurance for all journeys. Vayu Travels is not liable for losses due to trip cancellations, medical emergencies, or lost baggage.</p>
          </Section>
          <Section title="5. Limitation of Liability">
            <p>Our liability is limited to the value of the services booked. We are not liable for indirect losses, consequential damages, or events beyond our control (force majeure).</p>
          </Section>
          <Section title="6. Governing Law">
            <p>These terms are governed by the laws of India. Disputes shall be subject to the jurisdiction of courts in New Delhi.</p>
          </Section>
        </div>
      </section>
    </Layout>
  );
}
