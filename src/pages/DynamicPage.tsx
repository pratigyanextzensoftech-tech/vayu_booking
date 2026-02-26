import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";

type PageData = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  content: string;
};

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
          content: typeof data.content === "string" ? data.content : "",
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

  if (notFound || !page) return <NotFound />;

  return (
    <Layout title={page.meta_title || page.title} description={page.meta_description || undefined}>
      <section className="bg-brand-gradient pt-28 pb-16">
        <div className="container-site text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">{page.title}</h1>
        </div>
      </section>

      <section className="section-pad bg-background">
        <div className="container-site max-w-3xl prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: page.content }} />
      </section>
    </Layout>
  );
}
