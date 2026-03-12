import { ReactNode, useEffect } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useInjectedScripts } from "@/hooks/useInjectedScripts";
import { useCanonical } from "@/hooks/useCanonical";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  canonicalUrl?: string;
}

export default function Layout({ children, title, description, canonicalUrl }: LayoutProps) {
  useInjectedScripts();
  useCanonical(canonicalUrl);

  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }
  }, [title, description]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
