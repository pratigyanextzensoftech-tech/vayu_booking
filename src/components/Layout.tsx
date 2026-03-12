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
  keywords?: string;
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

function setJsonLd(id: string, json: object) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  const str = JSON.stringify(json);
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = str;
}

export default function Layout({ children, title, description, canonicalUrl, ogImage, keywords }: LayoutProps) {
  useInjectedScripts();
  const seo = useSeoDefaults();
  useCanonical(canonicalUrl, seo?.canonical_base_url);

  useEffect(() => {
    if (!seo) return;

    const finalTitle = title || seo.default_meta_title || "";
    const finalDesc = description || seo.default_meta_description || "";
    const finalOgImage = ogImage || seo.og_image || "";
    const finalKeywords = keywords || seo.default_meta_keywords || "";

    // Title
    if (finalTitle) document.title = finalTitle;

    // Standard meta
    if (finalDesc) setMeta("description", finalDesc);
    if (finalKeywords) setMeta("keywords", finalKeywords);
    if (seo.robots_default) setMeta("robots", seo.robots_default);

    // Verification
    if (seo.google_site_verification) setMeta("google-site-verification", seo.google_site_verification);
    if (seo.bing_site_verification) setMeta("msvalidate.01", seo.bing_site_verification);

    // Open Graph
    if (finalTitle) setMeta("og:title", finalTitle, "property");
    if (finalDesc) setMeta("og:description", finalDesc, "property");
    if (finalOgImage) setMeta("og:image", finalOgImage, "property");
    if (seo.og_site_name) setMeta("og:site_name", seo.og_site_name, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", window.location.href, "property");

    // Twitter Card
    setMeta("twitter:card", "summary_large_image");
    if (finalTitle) setMeta("twitter:title", finalTitle);
    if (finalDesc) setMeta("twitter:description", finalDesc);
    if (finalOgImage) setMeta("twitter:image", finalOgImage);
    if (seo.twitter_handle) setMeta("twitter:site", seo.twitter_handle);

    // JSON-LD Organization
    if (seo.schema_org_name) {
      const orgSchema: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: seo.schema_org_name,
      };
      if (seo.schema_org_url) orgSchema.url = seo.schema_org_url;
      if (seo.schema_org_logo) orgSchema.logo = seo.schema_org_logo;
      if (seo.schema_org_phone || seo.schema_org_email) {
        orgSchema.contactPoint = {
          "@type": "ContactPoint",
          ...(seo.schema_org_phone && { telephone: seo.schema_org_phone }),
          ...(seo.schema_org_email && { email: seo.schema_org_email }),
          contactType: "customer service",
        };
      }
      setJsonLd("org-jsonld", orgSchema);
    }

    // Google Analytics — defer to avoid blocking
    if (seo.google_analytics_id && !document.getElementById("ga-script")) {
      setTimeout(() => {
        if (document.getElementById("ga-script")) return;
        const s1 = document.createElement("script");
        s1.id = "ga-script";
        s1.async = true;
        s1.src = `https://www.googletagmanager.com/gtag/js?id=${seo.google_analytics_id}`;
        document.head.appendChild(s1);
        const s2 = document.createElement("script");
        s2.id = "ga-config";
        s2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${seo.google_analytics_id}');`;
        document.head.appendChild(s2);
      }, 3000);
    }

    // Google Tag Manager — defer to avoid blocking
    if (seo.google_tag_manager_id && !document.getElementById("gtm-script")) {
      setTimeout(() => {
        if (document.getElementById("gtm-script")) return;
        const s = document.createElement("script");
        s.id = "gtm-script";
        s.textContent = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${seo.google_tag_manager_id}');`;
        document.head.appendChild(s);
      }, 3000);
    }
  }, [title, description, ogImage, keywords, seo]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
