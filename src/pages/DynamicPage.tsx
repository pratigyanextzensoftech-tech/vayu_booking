import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Home } from "lucide-react";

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
          content: typeof data.content === "string" ? data.content : "",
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
          <Skeleton className="w-full h-64 md:h-80" />
          <div className="container-site py-10 space-y-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !page) return <NotFound />;

  return (
    <Layout title={page.meta_title || page.title} description={page.meta_description || undefined}>
      {/* Hero Banner */}
      <section className="relative bg-brand-gradient pt-28 pb-16 md:pt-32 md:pb-20 overflow-hidden">
        {page.image && (
          <img src={page.image} alt={page.title} className="absolute inset-0 w-full h-full object-cover opacity-20" />
        )}
        <div className="relative container-site text-center">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4 animate-fade-in-up">
            {page.title}
          </h1>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="container-site py-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className="flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{page.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Content */}
      <section className="pb-16 md:pb-24 bg-background">
        <div className="container-site max-w-4xl">
          {page.image && (
            <div className="rounded-2xl overflow-hidden mb-8 shadow-md">
              <img src={page.image} alt={page.title} className="w-full h-auto object-cover max-h-[480px]" />
            </div>
          )}
          <div className="prose prose-lg max-w-none prose-headings:font-display prose-a:text-primary" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      </section>
    </Layout>
  );
}
