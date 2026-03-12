import { ReactNode, useEffect } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useInjectedScripts } from "@/hooks/useInjectedScripts";
import { useCanonical } from "@/hooks/useCanonical";
import { useSeoDefaults } from "@/hooks/useSeoDefaults";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
}

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!content) { el?.remove(); return; }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export default function Layout({ children, title, description, canonicalUrl, ogImage }: LayoutProps) {
  useInjectedScripts();
  useCanonical(canonicalUrl);
  const seo = useSeoDefaults();

  useEffect(() => {
    const finalTitle = title || seo?.default_meta_title || "";
    const finalDesc = description || seo?.default_meta_description || "";
    const finalOgImage = ogImage || seo?.og_image || "";

    if (finalTitle) document.title = finalTitle;

    // Standard meta
    if (finalDesc) setMeta("description", finalDesc);

    // Open Graph
    if (finalTitle) setMeta("og:title", finalTitle, "property");
    if (finalDesc) setMeta("og:description", finalDesc, "property");
    if (finalOgImage) setMeta("og:image", finalOgImage, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", window.location.href, "property");

    // Twitter Card
    setMeta("twitter:card", "summary_large_image");
    if (finalTitle) setMeta("twitter:title", finalTitle);
    if (finalDesc) setMeta("twitter:description", finalDesc);
    if (finalOgImage) setMeta("twitter:image", finalOgImage);
  }, [title, description, ogImage, seo]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
