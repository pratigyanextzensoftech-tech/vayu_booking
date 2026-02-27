import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { useMenus } from "@/hooks/useMenus";
import { getIconForUrl } from "@/lib/icons";
import { useSettings } from "@/hooks/useSettings";

const defaultQuickLinks = [
  { label: "Flights", href: "/flights" },
  { label: "Holidays", href: "/holidays" },
  { label: "Hotels", href: "/hotels" },
  { label: "Visa Services", href: "/visa" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const defaultPolicyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
];

export default function Footer() {
  const { getMenuByLocation, getTopItems } = useMenus();
  const { settings } = useSettings();
  const contactPhone = settings.contact_phone || "+91 12345 67890";
  const contactEmail = settings.contact_email || "info@vayubooking.com";
  const contactAddress = settings.contact_address || "123, Travel Tower, Connaught Place, New Delhi - 110001, India";
  const footerMenu = getMenuByLocation("footer");
  const policiesMenu = getMenuByLocation("footer_policies");

  const quickLinks = footerMenu
    ? getTopItems(footerMenu).map((item) => ({
        label: item.label,
        href: item.url,
        target: item.target,
        icon: getIconForUrl(item.url, item.icon),
      }))
    : defaultQuickLinks.map((l) => ({ ...l, target: "_self", icon: getIconForUrl(l.href) }));

  const policyLinks = policiesMenu
    ? getTopItems(policiesMenu).map((item) => ({
        label: item.label,
        href: item.url,
        target: item.target,
      }))
    : defaultPolicyLinks.map((l) => ({ ...l, target: "_self" }));

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-site py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <div className="bg-white rounded-xl px-3 py-2 inline-block">
                <img src={logoImg} alt="Vayubooking" className="h-9 w-auto object-contain" />
              </div>
            </Link>
            <p className="text-primary-foreground/75 text-sm leading-relaxed mb-6">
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
                  className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-primary-foreground/70 hover:text-white hover:bg-white/20 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links from DB */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-white">Quick Links</h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href + link.label}>
                    <Link
                      to={link.href}
                      target={link.target === "_blank" ? "_blank" : undefined}
                      className="text-sm text-primary-foreground/70 hover:text-white transition-colors flex items-center gap-2"
                    >
                      <Icon className="w-3.5 h-3.5 opacity-60" />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-white">Policies</h4>
            <ul className="space-y-2.5 mb-6">
              {policyLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    to={link.href}
                    target={link.target === "_blank" ? "_blank" : undefined}
                    className="text-sm text-primary-foreground/70 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white/50 inline-block" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {settings.iata_code && (
              <div className="p-4 rounded-xl bg-white/10 border border-white/20">
                <p className="text-xs text-white/60 mb-1">IATA Accredited</p>
                {settings.iata_url ? (
                  <a href={settings.iata_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-white hover:underline">
                    License No: {settings.iata_code}
                  </a>
                ) : (
                  <p className="text-sm font-semibold text-white">License No: {settings.iata_code}</p>
                )}
              </div>
            )}
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-base mb-5 text-white">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-white/60 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-primary-foreground/70">
                  {contactAddress}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-white/60 flex-shrink-0" />
                <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="text-sm text-primary-foreground/70 hover:text-white transition-colors">
                  {contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-white/60 flex-shrink-0" />
                <a href={`mailto:${contactEmail}`} className="text-sm text-primary-foreground/70 hover:text-white transition-colors">
                  {contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-primary-foreground/50 text-center">
            © {new Date().getFullYear()} Vayubooking Pvt. Ltd. All rights reserved.
          </p>
          <p className="text-xs text-primary-foreground/50">
            we for vayu! ✈️
          </p>
        </div>
      </div>
    </footer>
  );
}
