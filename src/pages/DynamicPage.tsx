import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import HeroBanner from "@/components/HeroBanner";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeHtml, extractContent } from "@/lib/htmlUtils";

type PageData = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  content: string;
  image: string | null;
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
        .in("status", ["published", "active"])
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setPage({
          ...data,
          content: extractContent(data.content),
          image: data.image ?? null,
        });
      }
      setLoading(false);
    };
    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-[340px] md:h-[420px]" />
          <div className="container-site py-12 max-w-4xl space-y-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !page) return <NotFound />;

  return (
    <Layout title={page.meta_title || page.title} description={page.meta_description || undefined}>
      <HeroBanner
        title={page.title}
        image={page.image}
        breadcrumbs={[{ label: page.title }]}
      />

      <section className="py-12 md:py-16 bg-background">
        <div className="container-site max-w-4xl">
          <article className="bg-card rounded-2xl border border-border/60 shadow-sm p-6 md:p-10">
            <div
              className="prose prose-lg max-w-none
                prose-headings:font-display prose-headings:text-foreground
                prose-p:text-foreground/85 prose-p:leading-relaxed
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-img:rounded-xl prose-img:shadow-md
                prose-blockquote:border-primary/40 prose-blockquote:bg-muted/30 prose-blockquote:rounded-r-xl prose-blockquote:py-1
                rich-content"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
            />
          </article>
        </div>
      </section>
    </Layout>
  );
}
