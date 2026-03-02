import Layout from "@/components/Layout";
import ContactForm from "@/components/ContactForm";
import { Phone, Mail, MapPin, Clock, ExternalLink } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

interface AddressEntry {
  label: string;
  address: string;
  map_url: string;
}

function parseAddresses(raw: string, fallbackAddress: string): AddressEntry[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.some((a: any) => a.address)) return parsed;
  } catch {}
  return [{ label: "Office Address", address: fallbackAddress, map_url: "" }];
}

export default function ContactPage() {
  const { settings } = useSettings();
  const contactPhone = settings.contact_phone || "+91 12345 67890";
  const contactEmail = settings.contact_email || "info@vayubooking.com";
  const fallbackAddress = settings.contact_address || "123, Travel Tower, Connaught Place, New Delhi - 110001, India";
  const businessHours = settings.business_hours || "Mon–Sat: 9:00 AM – 7:00 PM\nSun: 10:00 AM – 4:00 PM";
  const addresses = parseAddresses(settings.addresses_json || "[]", fallbackAddress);

  // Use first address with a map_url for the embedded map, fallback to default
  const mapAddress = addresses.find((a) => a.map_url) || null;
  const mapEmbedUrl = mapAddress?.map_url?.includes("google.com/maps/embed") 

    ? mapAddress.map_url
    : "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3110.4904910805135!2d-90.74374198803747!3d38.77538865377548!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87ded1ccdeb2d8d7%3A0xae8553ccce99ec8d!2s207%20Kerry%20Downs%20Dr%2C%20Dardenne%20Prairie%2C%20MO%2063368%2C%20USA!5e0!3m2!1sen!2sin!4v1772431203317!5m2!1sen!2sin";

  return (
    <Layout
      title="Contact Us | Vayu Travels"
      description="Get in touch with our travel experts. Call, email, or visit us. We're here to help plan your perfect trip."
    >
      {/* Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Get In <span className="text-cta">Touch</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Our travel experts are ready to help you plan the perfect journey.
          </p>
        </div>
      </section>

      {/* Contact Info + Form */}
      <section className="section-pad bg-background">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Info */}
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-6">Contact Information</h2>
                <div className="space-y-5">
                  {/* Multiple Addresses */}
                  {addresses.map((addr, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                          {addr.label || `Office Address${addresses.length > 1 ? ` ${idx + 1}` : ""}`}
                        </p>
                        <p className="text-sm text-foreground whitespace-pre-line">{addr.address}</p>
                        {addr.map_url && (
                          <a
                            href={addr.map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                          >
                            <ExternalLink className="w-3 h-3" /> View on Map
                          </a>
                        )}
                      </div>
                    </div>
                  ))}

                  {[
                    { icon: Phone, label: "Phone", content: contactPhone },
                    { icon: Mail, label: "Email", content: contactEmail },
                    { icon: Clock, label: "Business Hours", content: businessHours },
                  ].map(({ icon: Icon, label, content }) => (
                    <div key={label} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
                        <p className="text-sm text-foreground whitespace-pre-line">{content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border">
                <h3 className="font-display text-xl font-bold text-foreground mb-6">Send Us a Message</h3>
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="pb-16 bg-background">
        <div className="container-site">
          <div className="rounded-2xl overflow-hidden border border-border shadow-sm" style={{ height: 400 }}>
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Office Location"
            />
          </div>
        </div>
      </section>
    </Layout>
  );
}
