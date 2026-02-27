import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube, Linkedin, MessageCircle, type LucideIcon } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { useMenus } from "@/hooks/useMenus";
import { getIconForUrl } from "@/lib/icons";
import { useSettings } from "@/hooks/useSettings";

const defaultQuickLinks = [
  { label: "Flights", href: "/flights" },
  { label: "Holidays", href: "/holidays" },
  { label: "Hotels", href: "/hotels" },
  { label: "Visa Services", href: "/visa" },
];

const defaultSupportLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Refund Policy", href: "/refund-policy" },
];

const defaultImportantLinks = [
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Blogs", href: "/blogs" },
  { label: "Offers", href: "/offers" },
];

type FooterLink = { label: string; href: string; target: string; icon?: ReturnType<typeof getIconForUrl> };

function buildLinks(
  menu: ReturnType<ReturnType<typeof useMenus>["getMenuByLocation"]>,
  getTopItems: any,
  defaults: { label: string; href: string }[],
  withIcon = false
): FooterLink[] {
  if (menu) {
    return getTopItems(menu).map((item: any) => ({
      label: item.label,
      href: item.url,
      target: item.target,
      ...(withIcon ? { icon: getIconForUrl(item.url, item.icon) } : {}),
    }));
  }
  return defaults.map((l) => ({
    ...l,
    target: "_self",
    ...(withIcon ? { icon: getIconForUrl(l.href) } : {}),
  }));
}

const SOCIAL_CONFIG: { key: string; icon: LucideIcon; label: string }[] = [
  { key: "social_facebook", icon: Facebook, label: "Facebook" },
  { key: "social_instagram", icon: Instagram, label: "Instagram" },
  { key: "social_twitter", icon: Twitter, label: "Twitter" },
  { key: "social_linkedin", icon: Linkedin, label: "LinkedIn" },
  { key: "social_youtube", icon: Youtube, label: "YouTube" },
  { key: "social_whatsapp", icon: MessageCircle, label: "WhatsApp" },
];

function parseAddresses(raw: string, fallback: string): { label: string; address: string; map_url: string }[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.some((a: any) => a.address)) return parsed;
  } catch {}
  return [{ label: "", address: fallback, map_url: "" }];
}

export default function Footer() {
  const { getMenuByLocation, getTopItems } = useMenus();
  const { settings } = useSettings();
  const contactPhone = settings.contact_phone || "+91 12345 67890";
  const contactEmail = settings.contact_email || "info@vayubooking.com";
  const fallbackAddress = settings.contact_address || "123, Travel Tower, Connaught Place, New Delhi - 110001, India";
  const addresses = parseAddresses(settings.addresses_json || "[]", fallbackAddress);

  const socialLinks = SOCIAL_CONFIG.filter(
    (s) => settings[s.key + "_enabled"] !== "false" && settings[s.key]
  ).map((s) => ({ icon: s.icon, href: settings[s.key], label: s.label }));

  const quickLinks = buildLinks(getMenuByLocation("footer"), getTopItems, defaultQuickLinks, true);
  const supportLinks = buildLinks(getMenuByLocation("footer_support"), getTopItems, defaultSupportLinks,true);
  const importantLinks = buildLinks(getMenuByLocation("footer_important"), getTopItems, defaultImportantLinks,true);

  return (
    <footer className="relative bg-primary text-primary-foreground overflow-hidden">
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-accent via-primary-foreground/20 to-accent" />

      {/* Main footer */}
      <div className="container-site pt-14 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10">

          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block mb-5">
              <div className="bg-white rounded-2xl px-4 py-2.5 inline-flex items-center shadow-lg shadow-black/10">
                <img src={logoImg} alt="Vayubooking" className="h-10 w-auto object-contain" />
              </div>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-xs">
              Your trusted travel partner for flights, holidays, hotels, and visa services.
              Making dreams a reality since 2015.
            </p>

            {/* Contact Info under logo */}
            <ul className="space-y-3">
              {addresses.map((addr, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-white/60" />
                  </div>
                  <div>
                    {addr.label && <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold block mb-0.5">{addr.label}</span>}
                    {addr.map_url ? (
                      <a href={addr.map_url} target="_blank" rel="noopener noreferrer" className="text-sm text-white/65 hover:text-white transition-colors leading-relaxed">
                        {addr.address}
                      </a>
                    ) : (
                      <span className="text-sm text-white/65 leading-relaxed">{addr.address}</span>
                    )}
                  </div>
                </li>
              ))}
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-white/60" />
                </div>
                <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="text-sm text-white/65 hover:text-white transition-colors">
                  {contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-white/60" />
                </div>
                <a href={`mailto:${contactEmail}`} className="text-sm text-white/65 hover:text-white transition-colors">
                  {contactEmail}
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-white text-[15px] mb-5 relative inline-block">
              Quick Links
              <span className="absolute -bottom-1.5 left-0 w-8 h-0.5 bg-accent rounded-full" />
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href + link.label}>
                    <Link
                      to={link.href}
                      target={link.target === "_blank" ? "_blank" : undefined}
                      className="group text-sm text-white/65 hover:text-white transition-all duration-200 flex items-center gap-2.5"
                    >
                      {Icon ? (
                        <Icon className="w-4 h-4 text-white/40 group-hover:text-accent transition-colors" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-accent transition-colors" />
                      )}
                      <span className="group-hover:translate-x-0.5 transition-transform duration-200">{link.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-white text-[15px] mb-5 relative inline-block">
              Support
              <span className="absolute -bottom-1.5 left-0 w-8 h-0.5 bg-accent rounded-full" />
            </h4>
            <ul className="space-y-3">
              {supportLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href + link.label}>
                    <Link
                      to={link.href}
                      target={link.target === "_blank" ? "_blank" : undefined}
                      className="group text-sm text-white/65 hover:text-white transition-all duration-200 flex items-center gap-2.5"
                    >
                      {Icon ? (
                        <Icon className="w-4 h-4 text-white/40 group-hover:text-accent transition-colors" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-accent transition-colors" />
                      )}
                      <span className="group-hover:translate-x-0.5 transition-transform duration-200">{link.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Important Links */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-white text-[15px] mb-5 relative inline-block">
              Important Links
              <span className="absolute -bottom-1.5 left-0 w-8 h-0.5 bg-accent rounded-full" />
            </h4>
            <ul className="space-y-3">
              {importantLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href + link.label}>
                    <Link
                      to={link.href}
                      target={link.target === "_blank" ? "_blank" : undefined}
                      className="group text-sm text-white/65 hover:text-white transition-all duration-200 flex items-center gap-2.5"
                    >
                      {Icon ? (
                        <Icon className="w-4 h-4 text-white/40 group-hover:text-accent transition-colors" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-accent transition-colors" />
                      )}
                      <span className="group-hover:translate-x-0.5 transition-transform duration-200">{link.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* IATA + Social Row */}
      <div className="border-t border-white/10">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* IATA Badge left */}
          {settings.iata_code ? (
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                <span className="text-xs font-black text-white">✈</span>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/50 font-semibold">IATA Accredited</p>
                {settings.iata_url ? (
                  <a href={settings.iata_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-white hover:underline">
                    License No: {settings.iata_code}
                  </a>
                ) : (
                  <p className="text-xs font-bold text-white">License No: {settings.iata_code}</p>
                )}
              </div>
            </div>
          ) : <div />}

          {/* Social Icons right */}
          <div className="flex items-center gap-2.5">
            {socialLinks.map(({ icon: Icon, href, label }, i) => (
              <a
                key={i}
                href={href}
                aria-label={label}
                className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/70 hover:text-white hover:bg-white/25 hover:scale-110 transition-all duration-200"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10">
        <div className="container-site py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} Vayubooking Pvt. Ltd. All rights reserved.
          </p>
          <p className="text-xs text-white/45 flex items-center gap-1">
            we for vayu! <span className="text-sm">✈️</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
