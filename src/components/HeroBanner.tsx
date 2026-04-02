import { ReactNode, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Home } from "lucide-react";

const FlightSearchForm = lazy(() => import("@/components/FlightSearchForm"));

interface BreadcrumbEntry {
  label: string;
  href?: string;
}

interface HeroBannerProps {
  title: string;
  subtitle?: string | null;
  image?: string | null;
  breadcrumbs: BreadcrumbEntry[];
  badge?: ReactNode;
  meta?: ReactNode;
  showFlightForm?: boolean;
}

export default function HeroBanner({ title, subtitle, image, breadcrumbs, badge, meta, showFlightForm = false }: HeroBannerProps) {
  return (
    <section className={`relative ${showFlightForm ? 'min-h-[500px] md:min-h-[600px] overflow-visible z-20' : 'min-h-[340px] md:min-h-[420px] overflow-hidden'} flex items-end`}>
      {/* Background image with parallax-like effect */}
      {image ? (
        <img
          src={image}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover scale-105"
          loading="eager"
          style={{ transform: "translateZ(0)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-hero-gradient" />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--hero-overlay)/0.92)] via-[hsl(var(--hero-overlay)/0.6)] to-[hsl(var(--hero-overlay)/0.3)]" />

      {/* Content */}
      <div className={`relative container-site w-full ${showFlightForm ? 'pt-28 md:pt-36 pb-8 md:pb-10' : 'pb-10 pt-32 md:pt-40 md:pb-14'} text-center`}>
        {badge && <div className="mb-4 animate-fade-in">{badge}</div>}

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-extrabold text-white leading-tight mb-3 animate-fade-in-up max-w-4xl mx-auto">
          {title}
        </h1>

        {subtitle && (
          <p className="text-white/75 text-base md:text-lg max-w-2xl mx-auto mb-4 animate-fade-in-up delay-100">
            {subtitle}
          </p>
        )}

        {meta && <div className="animate-fade-in-up delay-200 mb-5">{meta}</div>}

        {/* Breadcrumb */}
        <div className="animate-fade-in delay-300">
          <Breadcrumb>
            <BreadcrumbList className="justify-center text-white/60">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/" className="flex items-center gap-1 text-white/60 hover:text-white transition-colors">
                    <Home className="w-3.5 h-3.5" /> Home
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              {breadcrumbs.map((crumb, i) => (
                <span key={i} className="contents">
                  <BreadcrumbSeparator className="text-white/40" />
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink asChild>
                        <Link to={crumb.href} className="text-white/60 hover:text-white transition-colors">{crumb.label}</Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage className="text-white/90 line-clamp-1 max-w-[220px]">{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </span>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Flight Search Form inside hero */}
        {showFlightForm && (
          <div
            className="max-w-[1100px] mx-auto mt-8 animate-fade-in-up delay-200 relative z-30 overflow-visible"
            style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}
          >
            <Suspense
              fallback={
                <div className="h-48 bg-card/90 backdrop-blur-sm animate-pulse flex items-center justify-center text-muted-foreground text-sm">
                  Loading search form…
                </div>
              }
            >
              <FlightSearchForm />
            </Suspense>
          </div>
        )}
      </div>

    </section>
  );
}
