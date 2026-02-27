import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { stripHtml } from "@/lib/htmlUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, ArrowRight, FileX } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import HeroBanner from "@/components/HeroBanner";
import ContentSidebar from "@/components/ContentSidebar";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";

/* ─── Types ─── */
export interface ListingItem {
  id: string;
  title: string;
  slug: string;
  image?: string | null;
  excerpt?: string | null;
  date: string;
}

export interface ListingCategory {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface ListingPageProps {
  /* Data */
  type: "blog" | "offer";
  items: ListingItem[];
  categories: ListingCategory[];
  recentItems: ListingItem[];
  totalCount: number;

  /* Category filter */
  activeCategory?: { name: string; slug: string } | null;

  /* Pagination */
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;

  /* Search */
  searchQuery: string;
  onSearchChange: (q: string) => void;

  /* Meta */
  metaTitle?: string;
  metaDescription?: string;

  /* State */
  loading: boolean;
  notFound?: boolean;
}

export default function ListingPage({
  type,
  items,
  categories,
  recentItems,
  totalCount,
  activeCategory,
  page,
  pageSize,
  onPageChange,
  searchQuery,
  onSearchChange,
  metaTitle,
  metaDescription,
  loading,
  notFound,
}: ListingPageProps) {
  const label = type === "blog" ? "Blog" : "Offers";
  const basePath = type === "blog" ? "/blog" : "/offer";
  const totalPages = Math.ceil(totalCount / pageSize);

  const heroTitle = activeCategory
    ? `${activeCategory.name} ${label}`
    : `All ${label}`;

  const breadcrumbs = activeCategory
    ? [{ label, href: type === "blog" ? "/blogs" : "/offers" }, { label: activeCategory.name }]
    : [{ label }];

  if (notFound) {
    return (
      <Layout title="Category Not Found">
        <HeroBanner title="Category Not Found" breadcrumbs={[{ label, href: type === "blog" ? "/blogs" : "/offers" }, { label: "Not Found" }]} />
        <section className="py-20 bg-background">
          <div className="container-site text-center">
            <FileX className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Category not found</h2>
            <p className="text-muted-foreground mb-6">The category you're looking for doesn't exist.</p>
            <Link to={type === "blog" ? "/blogs" : "/offers"}>
              <Button variant="outline" className="rounded-xl">View All {label}</Button>
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-[280px] md:h-[340px]" />
          <div className="container-site py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full rounded-2xl" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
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

  return (
    <Layout title={metaTitle || heroTitle} description={metaDescription}>
      <HeroBanner
        title={heroTitle}
        subtitle={activeCategory ? `Browse ${totalCount} ${type === "blog" ? "posts" : "offers"} in ${activeCategory.name}` : `${totalCount} ${type === "blog" ? "posts" : "offers"} available`}
        breadcrumbs={breadcrumbs}
      />

      <section className="py-12 md:py-16 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Grid */}
          <div className="lg:col-span-2">
            {items.length === 0 ? (
              <div className="text-center py-20">
                <FileX className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground mb-2">No {label.toLowerCase()} found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? "Try a different search term." : "Check back later for new content."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {items.map((item) => (
                    <Link key={item.id} to={`${basePath}/${item.slug}`} className="group">
                      <Card className="rounded-2xl overflow-hidden border-border/60 shadow-sm card-lift h-full">
                        <div className="relative overflow-hidden">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-48 bg-muted flex items-center justify-center">
                              <FileX className="w-10 h-10 text-muted-foreground/20" />
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5">
                          <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(item.date), "MMM dd, yyyy")}
                          </p>
                          <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                            {item.title}
                          </h3>
                          {item.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{stripHtml(item.excerpt, 150)}</p>
                          )}
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                            Read More <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      disabled={page <= 1}
                      onClick={() => onPageChange(page - 1)}
                    >
                      Previous
                    </Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <Button
                        key={p}
                        variant={p === page ? "default" : "outline"}
                        size="sm"
                        className="rounded-xl w-9 h-9 p-0"
                        onClick={() => onPageChange(p)}
                      >
                        {p}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      disabled={page >= totalPages}
                      onClick={() => onPageChange(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <ContentSidebar
            type={type}
            categories={categories.map((c) => ({
              ...c,
              // Highlight active category
              name: c.slug === activeCategory?.slug ? `→ ${c.name}` : c.name,
            }))}
            recentItems={recentItems.map((item) => ({
              id: item.id,
              title: item.title,
              slug: item.slug,
              image: item.image,
              date: item.date,
            }))}
            basePath={basePath}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            highlightBox={type === "offer" ? { title: "Active Offers", count: totalCount } : undefined}
          />
        </div>
      </section>
    </Layout>
  );
}
