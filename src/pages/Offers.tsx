import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Calendar, ArrowRight, Search, Clock, ChevronLeft, ChevronRight,
  FileX, Flame, Tag,
} from "lucide-react";
import { format } from "date-fns";
import { stripHtml } from "@/lib/htmlUtils";

const PAGE_SIZE = 9;

type Offer = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  short_description: string | null;
  created_at: string;
  category_id: string | null;
  coupon_code: string | null;
};

type Category = { id: string; name: string; slug: string; count: number };
type RecentOffer = { id: string; name: string; slug: string; image: string | null; created_at: string };

export default function OffersPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const queryCat = categorySlug || "";

  const [allOffers, setAllOffers] = useState<Offer[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentOffers, setRecentOffers] = useState<RecentOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPage(1);

      const [catRes, offerRes, allOffersRes, recentRes] = await Promise.all([
        supabase.from("offer_categories").select("id,name,slug").order("name"),
        supabase
          .from("offers")
          .select("id,name,slug,image,short_description,created_at,category_id,coupon_code")
          .eq("status", "active")
          .order("created_at", { ascending: false }),
        supabase.from("offers").select("id,category_id").eq("status", "active"),
        supabase
          .from("offers")
          .select("id,name,slug,image,created_at")
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const cats = catRes.data ?? [];
      const offers = offerRes.data ?? [];
      const all = allOffersRes.data ?? [];

      setCategories(
        cats.map((c) => ({
          ...c,
          count: all.filter((o) => o.category_id === c.id).length,
        }))
      );

      let activeCatId: string | null = null;
      if (queryCat) {
        const found = cats.find((c) => c.slug === queryCat);
        if (found) activeCatId = found.id;
      }

      const filtered = activeCatId
        ? offers.filter((o) => o.category_id === activeCatId)
        : offers;

      setAllOffers(filtered);
      setRecentOffers(recentRes.data ?? []);
      setLoading(false);
    };
    fetchData();
  }, [queryCat]);

  const searched = useMemo(() => {
    if (!search.trim()) return allOffers;
    const q = search.toLowerCase();
    return allOffers.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        (o.short_description ?? "").toLowerCase().includes(q)
    );
  }, [allOffers, search]);

  const totalPages = Math.ceil(searched.length / PAGE_SIZE);
  const paged = searched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handlePageChange = useCallback((p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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
      <Layout title="Offers | Vayubooking">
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
      title={activeCategoryName ? `${activeCategoryName} Offers | Vayubooking` : "Offers | Vayubooking"}
      description="Explore the best travel deals, discounts and exclusive offers from Vayubooking"
    >
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden bg-brand-gradient pt-28 pb-20 md:pt-32 md:pb-24">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.02] blur-2xl" />
        </div>

        <div className="container-site relative text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
            <Flame className="w-4 h-4 text-white/80" />
            <span className="text-sm font-medium text-white/80">
              {activeCategoryName || "Our Offers"}
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4">
            {activeCategoryName ? `${activeCategoryName}` : "Exclusive Offers"}
          </h1>
          <p className="text-lg md:text-xl text-white/75 max-w-2xl mx-auto font-medium">
            Best travel deals, discounts and exclusive offers
          </p>
          {activeCategoryName && (
            <Link
              to="/offer"
              className="inline-flex items-center gap-1.5 mt-6 text-sm text-white/70 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> View all offers
            </Link>
          )}
        </div>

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
          {/* ─── Offer Grid ─── */}
          <div className="lg:col-span-2">
            {paged.length === 0 ? (
              <div className="text-center py-20">
                <FileX className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground mb-2">No offers found</h3>
                <p className="text-muted-foreground">
                  {search ? "Try a different search term." : "Check back later for new offers."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paged.map((offer) => {
                    const catName = getCategoryName(offer.category_id);
                    return (
                      <Link key={offer.id} to={`/offer/${offer.slug}`} className="group">
                        <Card className="rounded-2xl overflow-hidden border-border/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                          <div className="relative overflow-hidden aspect-[16/10]">
                            {offer.image ? (
                              <img
                                src={offer.image}
                                alt={offer.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <Tag className="w-10 h-10 text-muted-foreground/20" />
                              </div>
                            )}
                            {catName && (
                              <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-0 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm shadow-md">
                                {catName}
                              </Badge>
                            )}
                            {offer.coupon_code && (
                              <Badge className="absolute top-3 right-3 bg-cta text-cta-foreground border-0 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm shadow-md">
                                <Tag className="w-3 h-3 mr-1" /> {offer.coupon_code}
                              </Badge>
                            )}
                          </div>

                          <CardContent className="p-5 flex flex-col flex-1">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(offer.created_at), "MMM dd, yyyy")}
                              </span>
                            </div>

                            <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2 text-base">
                              {offer.name}
                            </h3>

                            {offer.short_description && (
                              <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                                {stripHtml(offer.short_description, 200)}
                              </p>
                            )}

                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all mt-auto">
                              View Offer <ArrowRight className="w-3.5 h-3.5" />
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
                    placeholder="Search offers…"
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

            {/* Active Offers Highlight */}
            <Card className="rounded-2xl border-0 bg-brand-gradient text-white shadow-md overflow-hidden">
              <CardContent className="p-5 text-center">
                <Flame className="w-8 h-8 mx-auto mb-2 opacity-90" />
                <p className="text-2xl font-extrabold">{allOffers.length}</p>
                <p className="text-sm font-medium opacity-80">Active Offers</p>
              </CardContent>
            </Card>

            {/* Categories */}
            {categories.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-3 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-primary" /> Categories
                  </h3>
                  <ul className="space-y-1">
                    <li>
                      <Link
                        to="/offer"
                        className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors group ${
                          !queryCat
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-primary/5 hover:text-primary"
                        }`}
                      >
                        <span className="group-hover:translate-x-0.5 transition-transform">All Offers</span>
                        <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                          {allOffers.length}
                        </span>
                      </Link>
                    </li>
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          to={`/offer/category/${cat.slug}`}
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

            {/* Recent Offers */}
            {recentOffers.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" /> Recent Offers
                  </h3>
                  <div className="space-y-4">
                    {recentOffers.map((item) => (
                      <Link key={item.id} to={`/offer/${item.slug}`} className="flex gap-3 group">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-[72px] h-[56px] rounded-xl object-cover flex-shrink-0 ring-1 ring-border/40 group-hover:ring-primary/40 transition-all"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-[72px] h-[56px] rounded-xl bg-muted flex-shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(item.created_at), "MMM dd, yyyy")}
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
