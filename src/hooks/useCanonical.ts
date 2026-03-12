import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Sets <link rel="canonical"> in <head> based on current pathname.
 * Uses canonical_base_url from SEO settings if provided.
 */
export function useCanonical(overrideUrl?: string, baseUrl?: string) {
  const { pathname } = useLocation();

  useEffect(() => {
    const base = baseUrl || window.location.origin;
    const canonical = overrideUrl || `${base}${pathname === "/" ? "" : pathname}`;
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;

    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonical);

    return () => { link?.remove(); };
  }, [pathname, overrideUrl, baseUrl]);
}
