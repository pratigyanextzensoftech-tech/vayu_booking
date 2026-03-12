import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://vayubooking.lovable.app";

/**
 * Sets a <link rel="canonical"> tag in <head> based on the current pathname.
 * Cleans up on unmount / route change.
 */
export function useCanonical(overrideUrl?: string) {
  const { pathname } = useLocation();

  useEffect(() => {
    const canonical = overrideUrl || `${SITE_URL}${pathname === "/" ? "" : pathname}`;
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;

    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }

    link.setAttribute("href", canonical);

    return () => {
      link?.remove();
    };
  }, [pathname, overrideUrl]);
}
