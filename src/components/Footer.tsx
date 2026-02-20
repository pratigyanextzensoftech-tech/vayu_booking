import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube, Send } from "lucide-react";

const quickLinks = [
  { label: "Flights", href: "/flights" },
  { label: "Holidays", href: "/holidays" },
  { label: "Hotels", href: "/hotels" },
  { label: "Visa Services", href: "/visa" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const policyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
];

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Main footer */}
      <div className="container-site py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-cta-gradient flex items-center justify-center">
                <span className="font-display font-bold text-primary text-base">V</span>
              </div>
              <div>
                <span className="font-display font-bold text-xl text-primary-foreground">Vayu</span>
                <span className="font-display font-bold text-xl text-cta ml-0.5">Travels</span>
              </div>
            </Link>
            <p className="text-primary-foreground/70 text-sm leading-relaxed mb-6">
              Your trusted travel partner for flights, holidays, hotels, and visa services. Making dreams a reality since 2015.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: Facebook, href: "#" },
                { icon: Twitter, href: "#" },
                { icon: Instagram, href: "#" },
                { icon: Youtube, href: "#" },
              ].map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="w-9 h-9 rounded-lg bg-primary-light/30 flex items-center justify-center text-primary-foreground/70 hover:text-cta hover:bg-primary-light/50 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-primary-foreground">Quick Links</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-cta transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-cta inline-block" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-primary-foreground">Policies</h4>
            <ul className="space-y-2.5 mb-6">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-cta transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-cta inline-block" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="p-4 rounded-xl bg-primary-light/20 border border-primary-light/30">
              <p className="text-xs text-primary-foreground/60 mb-1">IATA Accredited</p>
              <p className="text-sm font-semibold text-primary-foreground">License No: IATA-2015-IN</p>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-primary-foreground">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-cta mt-0.5 flex-shrink-0" />
                <span className="text-sm text-primary-foreground/70">
                  123, Travel Tower, Connaught Place,<br />New Delhi - 110001, India
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-cta flex-shrink-0" />
                <a href="tel:+911234567890" className="text-sm text-primary-foreground/70 hover:text-cta transition-colors">
                  +91 12345 67890
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-cta flex-shrink-0" />
                <a href="mailto:info@vayutravels.in" className="text-sm text-primary-foreground/70 hover:text-cta transition-colors">
                  info@vayutravels.in
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-primary-light/20">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-primary-foreground/50 text-center">
            © {new Date().getFullYear()} Vayu Travels Pvt. Ltd. All rights reserved.
          </p>
          <p className="text-xs text-primary-foreground/50">
            Designed with ❤️ for travelers
          </p>
        </div>
      </div>
    </footer>
  );
}
