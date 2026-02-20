import Layout from "@/components/Layout";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <h2 className="font-display text-xl font-bold text-foreground mb-3">{title}</h2>
    <div className="text-muted-foreground space-y-3 text-sm leading-relaxed">{children}</div>
  </div>
);

export default function PrivacyPolicy() {
  return (
    <Layout title="Privacy Policy | Vayu Travels" description="Privacy policy of Vayu Travels.">
      <section className="bg-brand-gradient pt-28 pb-12">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white">Privacy Policy</h1>
          <p className="text-white/70 mt-2 text-sm">Last updated: February 2026</p>
        </div>
      </section>
      <section className="section-pad bg-background">
        <div className="container-site max-w-3xl">
          <Section title="1. Information We Collect">
            <p>We collect personal information you provide when making bookings, enquiries, or contacting us — including name, email, phone number, passport details, and travel preferences.</p>
            <p>We also collect non-personal data such as browser type, IP address, and pages visited through cookies and analytics tools.</p>
          </Section>
          <Section title="2. How We Use Your Information">
            <p>Your information is used to process bookings, respond to enquiries, send travel updates, and improve our services. We do not sell your personal data to third parties.</p>
          </Section>
          <Section title="3. Data Security">
            <p>We implement industry-standard security measures including SSL encryption and secure databases to protect your data. Access is restricted to authorized personnel only.</p>
          </Section>
          <Section title="4. Cookies">
            <p>We use cookies to enhance your browsing experience. You may disable cookies in your browser settings, though some features may not function correctly.</p>
          </Section>
          <Section title="5. Third-Party Services">
            <p>We may share necessary information with airlines, hotels, and visa authorities to fulfill your bookings. These parties are bound by their own privacy policies.</p>
          </Section>
          <Section title="6. Contact Us">
            <p>For privacy concerns, email us at: <a href="mailto:privacy@vayutravels.in" className="text-primary underline">privacy@vayutravels.in</a></p>
          </Section>
        </div>
      </section>
    </Layout>
  );
}
