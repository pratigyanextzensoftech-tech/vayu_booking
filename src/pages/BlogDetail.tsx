import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import HeroBanner from "@/components/HeroBanner";
import ContentSidebar from "@/components/ContentSidebar";
import ShareButtons from "@/components/ShareButtons";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { sanitizeHtml, stripHtml } from "@/lib/htmlUtils";
import FlightSearchBanner from "@/components/FlightSearchBanner";

type Blog = {
  id: string;
  title: string;
  slug: string;
  sub_title: string | null;
  featured_image: string | null;
  short_description: string | null;
  long_description: string | null;
  content: string;
  meta_title: string | null;
  meta_description: string | null;
  meta_keyword: string | null;
  created_at: string;
  added_by: string | null;
  category_id: string | null;
  show_flight_form: boolean;
};

type RelatedBlog = {
  id: string;
  title: string;
  slug: string;
  featured_image: string | null;
  short_description: string | null;
  created_at: string;
};

type NavBlog = { title: string; slug: string } | null;
type CategoryCount = { id: string; name: string; slug: string; count: number };

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [related, setRelated] = useState<RelatedBlog[]>([]);
  const [recentPosts, setRecentPosts] = useState<RelatedBlog[]>([]);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [prevBlog, setPrevBlog] = useState<NavBlog>(null);
  const [nextBlog, setNextBlog] = useState<NavBlog>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("slug", slug ?? "")
        .in("status", ["published", "active"])
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const content = data.long_description || data.short_description || "";
      setBlog({ ...data, content, show_flight_form: (data as any).show_flight_form ?? true });

      // Parallel fetches
      const [relatedRes, recentRes, catRes, allBlogsRes] = await Promise.all([
        supabase
          .from("blogs")
          .select("id,title,slug,featured_image,short_description,created_at")
          .in("status", ["published", "active"])
          .neq("id", data.id)
          .eq("category_id", data.category_id ?? "")
          .order("created_at", { ascending: false })
          .limit(3),
        supabase
          .from("blogs")
          .select("id,title,slug,featured_image,short_description,created_at")
          .in("status", ["published", "active"])
          .neq("id", data.id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase.from("blog_categories").select("id,name,slug").order("name"),
        supabase
          .from("blogs")
          .select("id,title,slug,created_at,category_id")
          .in("status", ["published", "active"])
          .order("created_at", { ascending: false }),
      ]);

      setRelated(relatedRes.data ?? []);
      setRecentPosts(recentRes.data ?? []);

      // Category counts
      const allBlogs = allBlogsRes.data ?? [];
      const catCounts = (catRes.data ?? []).map((c) => ({
        ...c,
        count: allBlogs.filter((b) => b.category_id === c.id).length,
      }));
      setCategories(catCounts);

      // Prev / Next
      const currentIdx = allBlogs.findIndex((b) => b.id === data.id);
      setPrevBlog(currentIdx < allBlogs.length - 1 ? { title: allBlogs[currentIdx + 1].title, slug: allBlogs[currentIdx + 1].slug } : null);
      setNextBlog(currentIdx > 0 ? { title: allBlogs[currentIdx - 1].title, slug: allBlogs[currentIdx - 1].slug } : null);

      setLoading(false);
    };
    fetchAll();
  }, [slug]);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-[340px] md:h-[420px]" />
          <div className="container-site py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-64 w-full rounded-2xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-60 w-full" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !blog) return <NotFound />;

  return (
    <Layout title={blog.meta_title || blog.title} description={blog.meta_description || blog.short_description || undefined} ogImage={blog.featured_image || undefined}>
      <HeroBanner
        title={blog.title}
        subtitle={blog.sub_title}
        image={blog.featured_image}
        breadcrumbs={[
          { label: "Blog", href: "/blogs" },
          { label: blog.title },
        ]}
        meta={
          <div className="flex items-center justify-center gap-5 text-white/70 text-sm">
            {blog.added_by && (
              <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {blog.added_by}</span>
            )}
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(blog.created_at), "MMMM dd, yyyy")}</span>
          </div>
        }
      />

      <FlightSearchBanner show={blog.show_flight_form} />

      {/* Content + Sidebar */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <article className="lg:col-span-2 space-y-8">
            {/* Featured Image & Title */}
            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden">
              {blog.featured_image && (
                <img
                  src={blog.featured_image}
                  alt={blog.title}
                  className="w-full h-auto max-h-[480px] object-cover"
                  loading="eager"
                />
              )}
              <div className="p-6 md:p-10">
                <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground leading-tight mb-4">
                  {blog.title}
                </h1>
                {blog.sub_title && (
                  <p className="text-lg text-muted-foreground mb-4">{blog.sub_title}</p>
                )}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                  {blog.added_by && (
                    <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {blog.added_by}</span>
                  )}
                  <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(blog.created_at), "MMMM dd, yyyy")}</span>
                </div>
                <hr className="border-border/60 mb-6" />
                <div
                  className="prose prose-lg max-w-none
                    prose-headings:font-display prose-headings:text-foreground
                    prose-p:text-foreground/85 prose-p:leading-relaxed
                    prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                    prose-img:rounded-xl prose-img:shadow-md
                    prose-blockquote:border-primary/40 prose-blockquote:bg-muted/30 prose-blockquote:rounded-r-xl prose-blockquote:py-1
                    rich-content"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.long_description || blog.content) }}
                />
              </div>
            </div>

            {/* Tags & Share */}
            <div className="bg-card rounded-2xl border border-border/60 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              {blog.meta_keyword && (
                <div className="flex flex-wrap gap-2">
                  {blog.meta_keyword.split(",").map((tag, i) => (
                    <span key={i} className="badge-teal text-xs">{tag.trim()}</span>
                  ))}
                </div>
              )}
              <div className="flex-shrink-0">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Share</p>
                <ShareButtons url={shareUrl} title={blog.title} />
              </div>
            </div>

            {/* Prev / Next */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevBlog ? (
                <Link to={`/blog/${prevBlog.slug}`} className="group flex items-center gap-3 bg-card border border-border/60 rounded-2xl p-4 shadow-sm hover:border-primary/40 transition-colors">
                  <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground font-medium">Previous</p>
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">{prevBlog.title}</p>
                  </div>
                </Link>
              ) : <div />}
              {nextBlog && (
                <Link to={`/blog/${nextBlog.slug}`} className="group flex items-center justify-end gap-3 bg-card border border-border/60 rounded-2xl p-4 shadow-sm hover:border-primary/40 transition-colors text-right">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground font-medium">Next</p>
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">{nextBlog.title}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </Link>
              )}
            </div>
          </article>

          {/* Sidebar */}
          <ContentSidebar
            type="blog"
            categories={categories}
            recentItems={recentPosts.map((p) => ({
              id: p.id,
              title: p.title,
              slug: p.slug,
              image: p.featured_image,
              date: p.created_at,
            }))}
            basePath=""
            searchQuery={sidebarSearch}
            onSearchChange={setSidebarSearch}
          />
        </div>
      </section>

      {/* Related Posts */}
      {related.length > 0 && (
        <section className="py-12 md:py-16 bg-muted/40">
          <div className="container-site">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
              Related Posts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group">
                  <Card className="rounded-2xl overflow-hidden border-border/60 shadow-sm card-lift h-full">
                    <div className="relative overflow-hidden">
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      ) : (
                        <div className="w-full h-48 bg-muted" />
                      )}
                    </div>
                    <CardContent className="p-5">
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {format(new Date(post.created_at), "MMM dd, yyyy")}
                      </p>
                      <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h3>
                      {post.short_description && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{stripHtml(post.short_description, 150)}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <FlightSearchBanner show={blog.show_flight_form} />
    </Layout>
  );
}
