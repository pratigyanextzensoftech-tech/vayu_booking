import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";

type EditorBlock = {
  id: string;
  type: "text" | "heading" | "image" | "button" | "divider";
  content: string;
};

type PageData = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  content: EditorBlock[];
};

function BlockRenderer({ block }: { block: EditorBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mt-8 mb-4">
          {block.content}
        </h2>
      );
    case "text":
      return (
        <p className="text-foreground/80 leading-relaxed mb-4 whitespace-pre-line">
          {block.content}
        </p>
      );
    case "image":
      return (
        <div className="my-6 rounded-2xl overflow-hidden">
          <img
            src={block.content}
            alt=""
            className="w-full h-auto object-cover rounded-2xl"
            loading="lazy"
          />
        </div>
      );
    case "button": {
      const [text, url] = block.content.split("|").map((s) => s.trim());
      return (
        <div className="my-6">
          <Link
            to={url || "#"}
            className="inline-block px-6 py-3 rounded-xl bg-cta-gradient text-cta-foreground font-semibold text-sm shadow-cta hover:scale-105 transition-transform"
          >
            {text || "Click Here"}
          </Link>
        </div>
      );
    }
    case "divider":
      return <hr className="my-8 border-border" />;
    default:
      return null;
  }
}

export default function DynamicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .eq("slug", slug ?? "")
        .eq("status", "published")
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setPage({
          ...data,
          content: Array.isArray(data.content) ? (data.content as unknown as EditorBlock[]) : [],
        });
      }
      setLoading(false);
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (notFound || !page) {
    return <NotFound />;
  }

  return (
    <Layout
      title={page.meta_title || page.title}
      description={page.meta_description || undefined}
    >
      {/* Page Hero */}
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
            {page.title}
          </h1>
        </div>
      </section>

      {/* Page Content */}
      <section className="section-pad bg-background">
        <div className="container-site max-w-3xl">
          {page.content.map((block) => (
            <BlockRenderer key={block.id} block={block} />
          ))}
        </div>
      </section>
    </Layout>
  );
}
