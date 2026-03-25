import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Plane, Palmtree, Hotel, CreditCard, Mail, ChevronDown, Headset, ArrowRight, UserCircle } from "lucide-react";
import CurrencySelector from "@/components/CurrencySelector";
import logoImg from "@/assets/logo.png";
import { useMenus } from "@/hooks/useMenus";
import { getIconForUrl } from "@/lib/icons";
import { useSettings } from "@/hooks/useSettings";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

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
  const [profileName, setProfileName] = useState<string | null>(null);
  const location = useLocation();
  const { getMenuByLocation, getTopItems, getChildren } = useMenus();
  const { settings } = useSettings();
  const { user } = useAuth();
  const contactPhone = settings.contact_phone || "+1 888-269-9567";

  useEffect(() => {
    if (user) {
      supabase.from("profiles").select("name").eq("user_id", user.id).single().then(({ data }) => {
        setProfileName(data?.name || user.email?.split("@")[0] || null);
      });
    } else {
      setProfileName(null);
    }
  }, [user]);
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
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-white shadow-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <img src={logoImg} alt="Vayubooking - we for vayu!" className="h-11 md:h-12 lg:h-14 w-auto object-contain" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-stretch self-stretch">
            {navLinks.map(({ label, href, icon: Icon, children }) => {
              const active = isActive(href);
              return (
                <div key={href + label} className="relative group">
                  <Link
                    to={href}
                    className={`
                      relative flex flex-col items-center justify-center gap-1
                      px-7 py-[1.2rem] pb-[1.3rem] min-w-[80px] text-center
                      transition-all duration-200 group border-t-[3px]
                    ${active
                        ? "text-primary border-primary bg-primary/5"
                        : "text-foreground/70 border-transparent hover:text-primary hover:bg-primary/5 hover:border-primary"
                      }
                    `}
                  >
                    <Icon className={`w-7 h-7 transition-transform duration-200 group-hover:scale-110 ${active ? "scale-110" : ""}`} />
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
                  className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg text-center transition-all duration-300 min-w-[56px] border-t-2 ${
                    active
                      ? "text-primary bg-primary/10 border-primary"
                      : "text-foreground/70 border-transparent hover:text-primary hover:bg-primary/10 hover:border-primary"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-[10px] font-bold uppercase tracking-wide leading-none">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-5 flex-shrink-0">
            
            <a
              href={`tel:${contactPhone.replace(/\s/g, "")}`}
              className="flex items-center gap-3 group transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors flex-shrink-0">
                <Headset className="w-5 h-5 text-primary" />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">24/7 Support</p>
                <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{contactPhone}</p>
              </div>
            </a>
            {user && profileName ? (
              <Link
                to="/customer/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm border border-primary text-primary hover:bg-primary/10 transition-all duration-200 whitespace-nowrap"
              >
                <UserCircle className="w-4 h-4" />
                {profileName}
              </Link>
            ) : (
              <Link
                to="/customer/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-semibold text-sm border border-primary text-primary hover:bg-primary/10 transition-all duration-200 whitespace-nowrap"
              >
                Login
              </Link>
            )}
          </div>

          {/* Tablet CTA */}
          <div className="hidden md:flex lg:hidden items-center gap-2 flex-shrink-0">
            {user && profileName ? (
              <Link to="/customer/dashboard" className="px-3 py-1.5 rounded-lg font-semibold text-xs border border-primary text-primary hover:bg-primary/10 transition-all duration-200 whitespace-nowrap inline-flex items-center gap-1.5">
                <UserCircle className="w-3.5 h-3.5" /> {profileName}
              </Link>
            ) : (
              <Link to="/customer/login" className="px-3 py-1.5 rounded-lg font-semibold text-xs border border-primary text-primary hover:bg-primary/10 transition-all duration-200 whitespace-nowrap">
                Login
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg transition-colors text-foreground hover:bg-muted"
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
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-300 border-l-[3px] ${
                    isActive(href) ? "bg-primary/10 text-primary border-primary" : "text-foreground border-transparent hover:bg-primary/10 hover:text-primary hover:border-primary"
                  }`}
                >
                  <Icon className="w-6 h-6" />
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
            <div className="mt-3 pt-3 border-t border-border flex flex-col gap-3">
              <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="flex items-center gap-3 px-4 py-2 group">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Headset className="w-4 h-4 text-primary" />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">24/7 Support</p>
                  <p className="text-sm font-bold text-foreground">{contactPhone}</p>
                  <p className="text-[10px] text-muted-foreground">Call us anytime for instant assistance</p>
                </div>
              </a>
              {user && profileName ? (
                <Link to="/customer/dashboard" className="mx-4 py-2.5 rounded-full font-semibold text-sm text-center border border-primary text-primary inline-flex items-center justify-center gap-2">
                  <UserCircle className="w-4 h-4" /> {profileName}
                </Link>
              ) : (
                <Link to="/customer/login" className="mx-4 py-2.5 rounded-full font-semibold text-sm text-center border border-primary text-primary inline-flex items-center justify-center">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
