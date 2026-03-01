import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const forceTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    forceTop();
    const raf = requestAnimationFrame(forceTop);
    const timeouts = [0, 60, 180, 320].map((ms) => window.setTimeout(forceTop, ms));
    const onLoad = () => forceTop();

    window.addEventListener("load", onLoad);

    return () => {
      cancelAnimationFrame(raf);
      timeouts.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("load", onLoad);
    };
  }, [pathname, search, hash]);

  useEffect(() => {
    const forceTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    const onDocumentClick = (event: MouseEvent) => {
      const element = event.target as HTMLElement | null;
      const anchor = element?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      const isInternalRoute = href.startsWith("/") && !href.startsWith("//");

      if (isInternalRoute) {
        forceTop();
      }
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, []);

  return null;
}



