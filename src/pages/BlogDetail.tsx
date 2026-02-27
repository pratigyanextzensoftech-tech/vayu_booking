import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Home, Calendar, User, Share2, Facebook, Twitter, Linkedin, Clock } from "lucide-react";
import { format } from "date-fns";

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
};

type RelatedBlog = {
  id: string;
  title: string;
  slug: string;
  featured_image: string | null;
  short_description: string | null;
  created_at: string;
};

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [related, setRelated] = useState<RelatedBlog[]>([]);
  const [recentPosts, setRecentPosts] = useState<RelatedBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetch = async () => {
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

      const content = typeof data.content === "string" ? data.content : "";
      setBlog({ ...data, content });

      // Fetch related (same category) and recent posts
      const [relatedRes, recentRes] = await Promise.all([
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
      ]);

      setRelated(relatedRes.data ?? []);
      setRecentPosts(recentRes.data ?? []);
      setLoading(false);
    };
    fetch();
  }, [slug]);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-64 md:h-96" />
          <div className="container-site py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-6 w-40" />
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !blog) return <NotFound />;

  return (
    <Layout title={blog.meta_title || blog.title} description={blog.meta_description || blog.short_description || undefined}>
      {/* Hero */}
      <section className="relative bg-brand-gradient pt-28 pb-16 md:pt-32 md:pb-20 overflow-hidden">
        {blog.featured_image && (
          <img src={blog.featured_image} alt={blog.title} className="absolute inset-0 w-full h-full object-cover opacity-15" />
        )}
        <div className="relative container-site text-center max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-3 animate-fade-in-up">{blog.title}</h1>
          {blog.sub_title && <p className="text-primary-foreground/80 text-lg">{blog.sub_title}</p>}
          <div className="flex items-center justify-center gap-4 mt-5 text-primary-foreground/70 text-sm">
            {blog.added_by && (
              <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{blog.added_by}</span>
            )}
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{format(new Date(blog.created_at), "MMM dd, yyyy")}</span>
          </div>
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
              <BreadcrumbLink asChild><Link to="/blogs">Blog</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="line-clamp-1 max-w-[200px]">{blog.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Content + Sidebar */}
      <section className="pb-16 md:pb-24 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <article className="lg:col-span-2">
            {blog.featured_image && (
              <div className="rounded-2xl overflow-hidden mb-8 shadow-md">
                <img src={blog.featured_image} alt={blog.title} className="w-full h-auto object-cover max-h-[500px]" />
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-headings:font-display prose-a:text-primary" dangerouslySetInnerHTML={{ __html: blog.long_description || blog.content }} />

            {/* Tags */}
            {blog.meta_keyword && (
              <div className="mt-8 pt-6 border-t border-border flex flex-wrap gap-2">
                {blog.meta_keyword.split(",").map((tag, i) => (
                  <span key={i} className="badge-teal text-xs">{tag.trim()}</span>
                ))}
              </div>
            )}

            {/* Share */}
            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2"><Share2 className="w-4 h-4" /> Share this post</p>
              <div className="flex items-center gap-3">
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="w-4 h-4" /></a>
                <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${encodeURIComponent(blog.title)}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"><Twitter className="w-4 h-4" /></a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"><Linkedin className="w-4 h-4" /></a>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-8">
            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-5">
                <h3 className="font-display text-lg font-bold text-foreground mb-4">Recent Posts</h3>
                <div className="space-y-4">
                  {recentPosts.length === 0 && <p className="text-sm text-muted-foreground">No posts yet.</p>}
                  {recentPosts.map((post) => (
                    <Link key={post.id} to={`/blog/${post.slug}`} className="flex gap-3 group">
                      {post.featured_image ? (
                        <img src={post.featured_image} alt={post.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-muted flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">{post.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(post.created_at), "MMM dd, yyyy")}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>

      {/* Related Posts */}
      {related.length > 0 && (
        <section className="pb-16 md:pb-24 bg-muted/50">
          <div className="container-site">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">Related Posts</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group">
                  <Card className="rounded-2xl overflow-hidden shadow-sm card-lift h-full">
                    {post.featured_image ? (
                      <img src={post.featured_image} alt={post.title} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="w-full h-48 bg-muted" />
                    )}
                    <CardContent className="p-5">
                      <p className="text-xs text-muted-foreground mb-2">{format(new Date(post.created_at), "MMM dd, yyyy")}</p>
                      <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                      {post.short_description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{post.short_description}</p>}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
