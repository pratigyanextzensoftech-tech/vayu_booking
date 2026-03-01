import { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Calendar, ArrowRight, Search, Clock, ChevronLeft, ChevronRight,
  FileX, Flame, BookOpen, User,
} from "lucide-react";
import { format } from "date-fns";
import { stripHtml } from "@/lib/htmlUtils";

const PAGE_SIZE = 9;

type Blog = {
  id: string;
  title: string;
  slug: string;
  featured_image: string | null;
  short_description: string | null;
  created_at: string;
  category_id: string | null;
  added_by: string | null;
  is_featured: boolean;
};

type Category = { id: string; name: string; slug: string; count: number };
type RecentPost = { id: string; title: string; slug: string; featured_image: string | null; created_at: string };

export default function BlogPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const queryCat = categorySlug || "";

  const [allBlogs, setAllBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [featuredPost, setFeaturedPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPage(1);

      const [catRes, blogRes, allBlogsRes, recentRes] = await Promise.all([
        supabase.from("blog_categories").select("id,name,slug").order("name"),
        supabase
          .from("blogs")
          .select("id,title,slug,featured_image,short_description,created_at,category_id,added_by,is_featured")
          .in("status", ["published", "active"])
          .order("created_at", { ascending: false }),
        supabase.from("blogs").select("id,category_id").in("status", ["published", "active"]),
        supabase
          .from("blogs")
          .select("id,title,slug,featured_image,created_at")
          .in("status", ["published", "active"])
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const cats = catRes.data ?? [];
      const blogs = blogRes.data ?? [];
      const all = allBlogsRes.data ?? [];

      setCategories(
        cats.map((c) => ({
          ...c,
          count: all.filter((b) => b.category_id === c.id).length,
        }))
      );

      // Filter by category if query param exists
      let activeCatId: string | null = null;
      if (queryCat) {
        const found = cats.find((c) => c.slug === queryCat);
        if (found) activeCatId = found.id;
      }

      const filtered = activeCatId
        ? blogs.filter((b) => b.category_id === activeCatId)
        : blogs;

      setAllBlogs(filtered);
      setRecentPosts(recentRes.data ?? []);

      // Featured post
      const feat = blogs.find((b) => b.is_featured) || blogs[0] || null;
      setFeaturedPost(feat);

      setLoading(false);
    };
    fetchData();
  }, [queryCat]);

  // Client-side search
  const searched = useMemo(() => {
    if (!search.trim()) return allBlogs;
    const q = search.toLowerCase();
    return allBlogs.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        (b.short_description ?? "").toLowerCase().includes(q)
    );
  }, [allBlogs, search]);

  const totalPages = Math.ceil(searched.length / PAGE_SIZE);
  const paged = searched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handlePageChange = useCallback(
    (p: number) => {
      setPage(p);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const getCategoryName = useCallback(
    (catId: string | null) => {
      if (!catId) return null;
      return categories.find((c) => c.id === catId)?.name ?? null;
    },
    [categories]
  );

  const activeCategoryName = useMemo(() => {
    if (!queryCat) return null;
    return categories.find((c) => c.slug === queryCat)?.name ?? null;
  }, [queryCat, categories]);

  if (loading) {
    return (
      <Layout title="Blog | Vayubooking">
        {/* Hero Skeleton */}
        <div className="relative bg-gradient-to-br from-primary-dark via-primary to-secondary pt-28 pb-16">
          <div className="container-site text-center">
            <Skeleton className="h-10 w-48 mx-auto mb-4 bg-white/20" />
            <Skeleton className="h-5 w-80 mx-auto bg-white/10" />
          </div>
        </div>
        <div className="container-site py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-60 w-full rounded-2xl" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title={activeCategoryName ? `${activeCategoryName} Blog | Vayubooking` : "Blog | Vayubooking"}
      description="Latest updates, insights and travel tips from Vayubooking"
    >
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden bg-brand-gradient pt-28 pb-20 md:pt-32 md:pb-24">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.02] blur-2xl" />
        </div>

        <div className="container-site relative text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
            <BookOpen className="w-4 h-4 text-white/80" />
            <span className="text-sm font-medium text-white/80">
              {activeCategoryName || "Our Blog"}
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4">
            {activeCategoryName ? `${activeCategoryName}` : "Our Blog"}
          </h1>
          <p className="text-lg md:text-xl text-white/75 max-w-2xl mx-auto font-medium">
            Latest updates, insights and travel tips
          </p>
          {activeCategoryName && (
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 mt-6 text-sm text-white/70 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> View all posts
            </Link>
          )}
        </div>

        {/* Wave separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto">
            <path
              d="M0 60V30C240 0 480 0 720 30C960 60 1200 60 1440 30V60H0Z"
              fill="hsl(var(--background))"
            />
          </svg>
        </div>
      </section>

      {/* ─── Main Content ─── */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ─── Blog Grid ─── */}
          <div className="lg:col-span-2">
            {paged.length === 0 ? (
              <div className="text-center py-20">
                <FileX className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground mb-2">No posts found</h3>
                <p className="text-muted-foreground">
                  {search ? "Try a different search term." : "Check back later for new content."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paged.map((blog) => {
                    const catName = getCategoryName(blog.category_id);
                    return (
                      <Link key={blog.id} to={`/blog/${blog.slug}`} className="group">
                        <Card className="rounded-2xl overflow-hidden border-border/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                          {/* Image */}
                          <div className="relative overflow-hidden aspect-[16/10]">
                            {blog.featured_image ? (
                              <img
                                src={blog.featured_image}
                                alt={blog.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <BookOpen className="w-10 h-10 text-muted-foreground/20" />
                              </div>
                            )}
                            {/* Category Badge */}
                            {catName && (
                              <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-0 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm shadow-md">
                                {catName}
                              </Badge>
                            )}
                          </div>

                          <CardContent className="p-5 flex flex-col flex-1">
                            {/* Meta */}
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(blog.created_at), "MMM dd, yyyy")}
                              </span>
                              {blog.added_by && (
                                <span className="flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {blog.added_by}
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2 text-base">
                              {blog.title}
                            </h3>

                            {/* Excerpt */}
                            {blog.short_description && (
                              <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                                {stripHtml(blog.short_description, 200)}
                              </p>
                            )}

                            {/* Read More */}
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all mt-auto">
                              Read More <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>

                {/* ─── Pagination ─── */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl gap-1"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <Button
                        key={p}
                        variant={p === page ? "default" : "outline"}
                        size="sm"
                        className="rounded-xl w-9 h-9 p-0"
                        onClick={() => handlePageChange(p)}
                      >
                        {p}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl gap-1"
                      disabled={page >= totalPages}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ─── Sidebar ─── */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            {/* Search */}
            <Card className="rounded-2xl border-border/60 shadow-sm">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search posts…"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl border border-border bg-muted/40 pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Categories */}
            {categories.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" /> Categories
                  </h3>
                  <ul className="space-y-1">
                    <li>
                      <Link
                        to="/blog"
                        className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors group ${
                          !queryCat
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-primary/5 hover:text-primary"
                        }`}
                      >
                        <span className="group-hover:translate-x-0.5 transition-transform">All Posts</span>
                        <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                          {allBlogs.length}
                        </span>
                      </Link>
                    </li>
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          to={`/blog/category/${cat.slug}`}
                          className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors group ${
                            queryCat === cat.slug
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-foreground hover:bg-primary/5 hover:text-primary"
                          }`}
                        >
                          <span className="group-hover:translate-x-0.5 transition-transform">{cat.name}</span>
                          <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                            {cat.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Featured Post */}
            {featuredPost && (
              <Card className="rounded-2xl border-0 overflow-hidden shadow-md">
                <Link to={`/blog/${featuredPost.slug}`} className="group block">
                  <div className="relative">
                    {featuredPost.featured_image ? (
                      <img
                        src={featuredPost.featured_image}
                        alt={featuredPost.title}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-40 bg-brand-gradient" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <Badge className="bg-cta text-cta-foreground border-0 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1 w-fit">
                        <Flame className="w-3 h-3" /> Featured
                      </Badge>
                      <h4 className="font-display font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-primary-light transition-colors">
                        {featuredPost.title}
                      </h4>
                    </div>
                  </div>
                </Link>
              </Card>
            )}

            {/* Recent Posts */}
            {recentPosts.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" /> Recent Posts
                  </h3>
                  <div className="space-y-4">
                    {recentPosts.map((post) => (
                      <Link key={post.id} to={`/blog/${post.slug}`} className="flex gap-3 group">
                        {post.featured_image ? (
                          <img
                            src={post.featured_image}
                            alt={post.title}
                            className="w-[72px] h-[56px] rounded-xl object-cover flex-shrink-0 ring-1 ring-border/40 group-hover:ring-primary/40 transition-all"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-[72px] h-[56px] rounded-xl bg-muted flex-shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {post.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(post.created_at), "MMM dd, yyyy")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </section>
    </Layout>
  );
}
