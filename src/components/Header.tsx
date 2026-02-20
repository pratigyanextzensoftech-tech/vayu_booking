import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone } from "lucide-react";
import logoImg from "@/assets/logo.png";

const navLinks = [
  { label: "Flights", href: "/flights" },
  { label: "Holidays", href: "/holidays" },
  { label: "Hotels", href: "/hotels" },
  { label: "Visa", href: "/visa" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solidBg ? "bg-white shadow-md" : "bg-transparent"
      }`}
    >
      <div className="container-site">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src={logoImg}
              alt="Vayubooking - we for vayu!"
              className="h-10 md:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`nav-link text-sm font-semibold transition-colors duration-200 ${
                  solidBg
                    ? location.pathname === link.href
                      ? "text-primary"
                      : "text-foreground hover:text-primary"
                    : location.pathname === link.href
                    ? "text-white"
                    : "text-white/90 hover:text-white"
                } ${location.pathname === link.href ? "active" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:+911234567890"
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                solidBg ? "text-foreground/70 hover:text-primary" : "text-white/80 hover:text-white"
              }`}
            >
              <Phone className="w-4 h-4" />
              +91 12345 67890
            </a>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-105 transition-all duration-200"
            >
              Free Enquiry
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${
              solidBg ? "text-foreground hover:bg-muted" : "text-white hover:bg-white/10"
            }`}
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
          <div className="container-site py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  location.pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 pt-3 border-t border-border flex flex-col gap-2">
              <a
                href="tel:+911234567890"
                className="flex items-center gap-2 px-4 py-2 text-sm text-foreground/70"
              >
                <Phone className="w-4 h-4" />
                +91 12345 67890
              </a>
              <Link
                to="/contact"
                className="mx-4 py-3 rounded-xl font-semibold text-sm text-center bg-cta-gradient text-cta-foreground shadow-cta"
              >
                Free Enquiry
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
