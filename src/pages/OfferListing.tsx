import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ListingPage, { ListingItem, ListingCategory } from "@/components/ListingPage";

const PAGE_SIZE = 8;

export default function OfferListing() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const queryCat = categorySlug || searchParams.get("category") || "";

  const [allOffers, setAllOffers] = useState<any[]>([]);
  const [categories, setCategories] = useState<ListingCategory[]>([]);
  const [recentItems, setRecentItems] = useState<ListingItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<{ name: string; slug: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setNotFound(false);
      setPage(1);

      const { data: catData } = await supabase.from("offer_categories").select("id,name,slug").order("name");
      const cats = catData ?? [];

      let activeCat: { id: string; name: string; slug: string } | null = null;
      if (queryCat) {
        activeCat = cats.find((c) => c.slug === queryCat) ?? null;
        if (!activeCat) {
          setNotFound(true);
          setLoading(false);
          return;
        }
      }
      setActiveCategory(activeCat ? { name: activeCat.name, slug: activeCat.slug } : null);

      let query = supabase
        .from("offers")
        .select("id,name,slug,image,short_description,created_at,category_id")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (activeCat) query = query.eq("category_id", activeCat.id);

      const { data: offerData } = await query;
      const offers = offerData ?? [];
      setAllOffers(offers);

      // Category counts
      const { data: allOffersData } = await supabase
        .from("offers")
        .select("id,category_id")
        .eq("status", "active");
      const all = allOffersData ?? [];

      setCategories(cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, count: all.filter((o) => o.category_id === c.id).length })));

      const recent = offers.slice(0, 5);
      setRecentItems(recent.map((o) => ({
        id: o.id,
        title: o.name,
        slug: o.slug,
        image: o.image,
        date: o.created_at,
        excerpt: o.short_description,
      })));

      setLoading(false);
    };
    fetchData();
  }, [queryCat]);

  const filtered = useMemo(() => {
    if (!search.trim()) return allOffers;
    const q = search.toLowerCase();
    return allOffers.filter((o) => o.name.toLowerCase().includes(q) || (o.short_description ?? "").toLowerCase().includes(q));
  }, [allOffers, search]);

  const totalCount = filtered.length;
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const items: ListingItem[] = paged.map((o) => ({
    id: o.id,
    title: o.name,
    slug: o.slug,
    image: o.image,
    excerpt: o.short_description,
    date: o.created_at,
  }));

  return (
    <ListingPage
      type="offer"
      items={items}
      categories={categories}
      recentItems={recentItems}
      totalCount={totalCount}
      activeCategory={activeCategory}
      page={page}
      pageSize={PAGE_SIZE}
      onPageChange={setPage}
      searchQuery={search}
      onSearchChange={(q) => { setSearch(q); setPage(1); }}
      metaTitle={activeCategory ? `${activeCategory.name} Offers | Vayubooking` : "Offers | Vayubooking"}
      loading={loading}
      notFound={notFound}
    />
  );
}
