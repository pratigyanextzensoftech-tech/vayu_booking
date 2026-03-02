import { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { useInjectedScripts } from "@/hooks/useInjectedScripts";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function Layout({ children, title, description }: LayoutProps) {
  useInjectedScripts();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
