import Layout from "@/components/Layout";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <h2 className="font-display text-xl font-bold text-foreground mb-3">{title}</h2>
    <div className="text-muted-foreground space-y-3 text-sm leading-relaxed">{children}</div>
  </div>
);

export default function RefundPolicy() {
  return (
    <Layout title="Refund & Cancellation Policy | Vayu Travels" description="Refund and cancellation policy of Vayu Travels.">
      <section className="bg-brand-gradient pt-28 pb-12">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white">Refund & Cancellation Policy</h1>
          <p className="text-white/70 mt-2 text-sm">Last updated: February 2026</p>
        </div>
      </section>
      <section className="section-pad bg-background">
        <div className="container-site max-w-3xl">
          <Section title="1. Flight Cancellations">
            <p>Cancellations made 72+ hours before departure: Full refund minus airline charges and our service fee of ₹500 per passenger.</p>
            <p>Cancellations within 24–72 hours: 50% refund subject to airline policy.</p>
            <p>Cancellations within 24 hours: No refund. Non-refundable tickets cannot be cancelled for a refund.</p>
          </Section>
          <Section title="2. Holiday Package Cancellations">
            <p>30+ days before travel: Full refund minus 10% administrative charge.</p>
            <p>15–30 days before travel: 50% refund of total package cost.</p>
            <p>Less than 15 days: No refund unless covered by travel insurance.</p>
          </Section>
          <Section title="3. Hotel Cancellations">
            <p>Hotel cancellation policies vary by property. Refund eligibility depends on the individual hotel's policy communicated at booking.</p>
          </Section>
          <Section title="4. Visa Services">
            <p>Visa application fees are non-refundable once submitted to the embassy. Our service fee is refundable only if we fail to submit your application.</p>
          </Section>
          <Section title="5. Refund Processing Time">
            <p>Approved refunds are processed within 7–14 business days to the original payment method.</p>
          </Section>
          <Section title="6. How to Cancel">
            <p>Email <a href="mailto:cancellations@vayutravels.in" className="text-primary underline">cancellations@vayutravels.in</a> or call +91 12345 67890 with your booking reference number.</p>
          </Section>
        </div>
      </section>
    </Layout>
  );
}
