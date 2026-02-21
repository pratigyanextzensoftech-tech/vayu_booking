import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Plane, Palmtree, Hotel, CreditCard, Mail, ChevronDown } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { useMenus } from "@/hooks/useMenus";
import { getIconForUrl } from "@/lib/icons";

// Fallback static links used when no "header" menu exists in DB
const defaultNavLinks = [
  { label: "Flights", href: "/flights", iconName: "plane" },
  { label: "Holidays", href: "/holidays", iconName: "palmtree" },
  { label: "Hotels", href: "/hotels", iconName: "hotel" },
  { label: "Visa", href: "/visa", iconName: "credit-card" },
  { label: "Contact", href: "/contact", iconName: "mail" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { getMenuByLocation, getTopItems, getChildren } = useMenus();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isHome = location.pathname === "/";
  const solidBg = isScrolled || !isHome || mobileOpen;
  const isActive = (href: string) => location.pathname === href;

  // Build nav links from DB menu or fallback
  const headerMenu = getMenuByLocation("header");
  const navLinks = headerMenu
    ? getTopItems(headerMenu).map((item) => ({
        label: item.label,
        href: item.url,
        icon: getIconForUrl(item.url, item.icon),
        target: item.target,
        children: getChildren(headerMenu, item.id).map((child) => ({
          label: child.label,
          href: child.url,
          target: child.target,
          icon: getIconForUrl(child.url, child.icon),
        })),
      }))
    : defaultNavLinks.map((l) => ({
        label: l.label,
        href: l.href,
        icon: getIconForUrl(l.href, l.iconName),
        target: "_self",
        children: [] as { label: string; href: string; target: string; icon: any }[],
      }));

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solidBg ? "bg-white shadow-md" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <img src={logoImg} alt="Vayubooking - we for vayu!" className="h-9 lg:h-12 w-auto object-contain" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(({ label, href, icon: Icon, children }) => {
              const active = isActive(href);
              return (
                <div key={href + label} className="relative group">
                  <Link
                    to={href}
                    className={`
                      flex flex-col items-center justify-center gap-0.5
                      px-5 xl:px-6 h-full min-w-[72px] text-center
                      border-t-[3px] transition-all duration-200
                      ${active
                        ? solidBg
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-white bg-white/15 text-white"
                        : solidBg
                          ? "border-transparent text-foreground/60 hover:border-primary hover:bg-primary/10 hover:text-primary"
                          : "border-transparent text-white/70 hover:border-white hover:bg-white/15 hover:text-white"
                      }
                    `}
                  >
                    <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${active ? "scale-110" : ""}`} />
                    <span className="text-[11px] font-bold uppercase tracking-wide leading-none">{label}</span>
                    {children.length > 0 && <ChevronDown className="w-3 h-3 absolute bottom-1 opacity-50" />}
                  </Link>

                  {/* Dropdown for children */}
                  {children.length > 0 && (
                    <div className="absolute top-full left-0 mt-0 w-52 bg-card border border-border rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="py-2">
                        {children.map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <Link
                              key={child.href + child.label}
                              to={child.href}
                              target={child.target === "_blank" ? "_blank" : undefined}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-muted hover:text-primary transition-colors"
                            >
                              <ChildIcon className="w-4 h-4 text-muted-foreground" />
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Tablet Nav */}
          <nav className="hidden md:flex lg:hidden items-center gap-1">
            {navLinks.map(({ label, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href + label}
                  to={href}
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 border-t-[3px] text-center transition-all duration-200 min-w-[56px] ${
                    active
                      ? solidBg ? "border-primary text-primary bg-primary/10" : "border-white text-white bg-white/15"
                      : solidBg ? "border-transparent text-foreground/70 hover:border-primary hover:text-primary hover:bg-primary/10" : "border-transparent text-white/80 hover:border-white hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wide leading-none">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <a
              href="tel:+911234567890"
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${solidBg ? "text-foreground/70 hover:text-primary" : "text-white/80 hover:text-white"}`}
            >
              <Phone className="w-4 h-4" />
              <span className="hidden xl:inline">+91 12345 67890</span>
            </a>
            <Link
              to="/contact"
              className="px-4 xl:px-5 py-2.5 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-105 transition-all duration-200 whitespace-nowrap"
            >
              Free Enquiry
            </Link>
          </div>

          {/* Tablet CTA */}
          <div className="hidden md:flex lg:hidden items-center gap-2 flex-shrink-0">
            <Link to="/contact" className="px-4 py-2 rounded-lg font-semibold text-xs bg-cta-gradient text-cta-foreground shadow-cta hover:scale-105 transition-all duration-200 whitespace-nowrap">
              Enquiry
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${solidBg ? "text-foreground hover:bg-muted" : "text-white hover:bg-white/10"}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-border shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {navLinks.map(({ label, href, icon: Icon, children }) => (
              <div key={href + label}>
                <Link
                  to={href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-colors ${
                    isActive(href) ? "bg-primary/10 text-primary border-l-[3px] border-primary" : "text-foreground hover:bg-muted hover:text-primary border-l-[3px] border-transparent"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </Link>
                {children.map((child) => {
                  const ChildIcon = child.icon;
                  return (
                    <Link
                      key={child.href + child.label}
                      to={child.href}
                      className="flex items-center gap-3 px-8 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
                    >
                      <ChildIcon className="w-4 h-4" />
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            ))}
            <div className="mt-3 pt-3 border-t border-border flex flex-col gap-2">
              <a href="tel:+911234567890" className="flex items-center gap-2 px-4 py-2 text-sm text-foreground/70">
                <Phone className="w-4 h-4" /> +91 12345 67890
              </a>
              <Link to="/contact" className="mx-4 py-3 rounded-xl font-semibold text-sm text-center bg-cta-gradient text-cta-foreground shadow-cta">
                Free Enquiry
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
