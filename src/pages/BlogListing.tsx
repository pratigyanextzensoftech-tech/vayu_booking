import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ListingPage, { ListingItem, ListingCategory } from "@/components/ListingPage";

const PAGE_SIZE = 8;

export default function BlogListing() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCat = categorySlug || searchParams.get("category") || "";

  const [allBlogs, setAllBlogs] = useState<any[]>([]);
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

      // Fetch categories
      const { data: catData } = await supabase.from("blog_categories").select("id,name,slug").order("name");
      const cats = catData ?? [];

      // Validate category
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

      // Fetch all published blogs
      let query = supabase
        .from("blogs")
        .select("id,title,slug,featured_image,short_description,created_at,category_id")
        .in("status", ["published", "active"])
        .order("created_at", { ascending: false });

      if (activeCat) query = query.eq("category_id", activeCat.id);

      const { data: blogData } = await query;
      const blogs = blogData ?? [];
      setAllBlogs(blogs);

      // Category counts (all blogs, not filtered)
      const { data: allBlogsData } = await supabase
        .from("blogs")
        .select("id,category_id")
        .in("status", ["published", "active"]);
      const all = allBlogsData ?? [];

      setCategories(cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, count: all.filter((b) => b.category_id === c.id).length })));

      // Recent 5
      const recentBlogs = (activeCat ? blogs : (blogData ?? [])).slice(0, 5);
      setRecentItems(recentBlogs.map((b) => ({
        id: b.id,
        title: b.title,
        slug: b.slug,
        image: b.featured_image,
        date: b.created_at,
        excerpt: b.short_description,
      })));

      setLoading(false);
    };
    fetchData();
  }, [queryCat]);

  // Client-side search filter
  const filtered = useMemo(() => {
    if (!search.trim()) return allBlogs;
    const q = search.toLowerCase();
    return allBlogs.filter((b) => b.title.toLowerCase().includes(q) || (b.short_description ?? "").toLowerCase().includes(q));
  }, [allBlogs, search]);

  const totalCount = filtered.length;
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const items: ListingItem[] = paged.map((b) => ({
    id: b.id,
    title: b.title,
    slug: b.slug,
    image: b.featured_image,
    excerpt: b.short_description,
    date: b.created_at,
  }));

  return (
    <ListingPage
      type="blog"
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
      metaTitle={activeCategory ? `${activeCategory.name} Blog | Vayubooking` : "Blog | Vayubooking"}
      loading={loading}
      notFound={notFound}
    />
  );
}
