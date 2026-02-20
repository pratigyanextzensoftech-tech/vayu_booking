import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ChevronDown } from "lucide-react";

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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || !isHome || mobileOpen
          ? "bg-primary shadow-md"
          : "bg-transparent"
      }`}
    >
      <div className="container-site">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-cta-gradient flex items-center justify-center shadow-cta">
              <span className="font-display font-bold text-primary text-base">V</span>
            </div>
            <div>
              <span className="font-display font-bold text-xl text-primary-foreground leading-none">
                Vayu
              </span>
              <span className="font-display font-bold text-xl text-cta leading-none ml-0.5">
                Travels
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`nav-link text-primary-foreground/90 hover:text-cta ${
                  location.pathname === link.href ? "text-cta active" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:+911234567890"
              className="flex items-center gap-2 text-primary-foreground/80 hover:text-cta text-sm font-medium transition-colors"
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
            className="md:hidden p-2 rounded-lg text-primary-foreground hover:bg-primary-light/30 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-primary border-t border-primary-light/20">
          <div className="container-site py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.href
                    ? "bg-primary-light/30 text-cta"
                    : "text-primary-foreground/90 hover:bg-primary-light/20 hover:text-cta"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 pt-3 border-t border-primary-light/20 flex flex-col gap-2">
              <a
                href="tel:+911234567890"
                className="flex items-center gap-2 px-4 py-2 text-sm text-primary-foreground/80"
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
