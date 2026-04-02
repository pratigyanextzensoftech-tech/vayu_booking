import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import HeroBanner from "@/components/HeroBanner";
import ContentSidebar from "@/components/ContentSidebar";
import ShareButtons from "@/components/ShareButtons";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tag, ExternalLink, Copy, Check, Flame } from "lucide-react";
import { sanitizeHtml, stripHtml } from "@/lib/htmlUtils";
import FlightSearchBanner from "@/components/FlightSearchBanner";

type Offer = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  short_description: string | null;
  long_description: string | null;
  coupon_code: string | null;
  offer_url: string | null;
  status: string;
  created_at: string;
  category_id: string | null;
  show_flight_form: boolean;
};

type RecentOffer = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  created_at: string;
};

type OfferCategory = { id: string; name: string; slug: string; count: number };

export default function OfferDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [recentOffers, setRecentOffers] = useState<RecentOffer[]>([]);
  const [categories, setCategories] = useState<OfferCategory[]>([]);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from("offers")
        .select("*")
        .eq("slug", slug ?? "")
        .eq("status", "active")
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setOffer({ ...data, show_flight_form: (data as any).show_flight_form ?? true });

      const [recentRes, catRes, allRes] = await Promise.all([
        supabase
          .from("offers")
          .select("id,name,slug,image,created_at")
          .eq("status", "active")
          .neq("id", data.id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase.from("offer_categories").select("id,name,slug").order("name"),
        supabase
          .from("offers")
          .select("id,category_id")
          .eq("status", "active"),
      ]);

      setRecentOffers(recentRes.data ?? []);
      const allOffers = allRes.data ?? [];
      setActiveCount(allOffers.length);

      const catCounts = (catRes.data ?? []).map((c) => ({
        ...c,
        count: allOffers.filter((o) => o.category_id === c.id).length,
      }));
      setCategories(catCounts);
      setLoading(false);
    };
    fetchAll();
  }, [slug]);

  const handleCopy = () => {
    if (offer?.coupon_code) {
      navigator.clipboard.writeText(offer.coupon_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-[340px] md:h-[420px]" />
          <div className="container-site py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-64 w-full rounded-2xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-12 w-48" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-60 w-full" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !offer) return <NotFound />;

  return (
    <Layout title={offer.name} description={offer.short_description || undefined} ogImage={offer.image || undefined}>
      <HeroBanner
        title={offer.name}
        subtitle={offer.short_description}
        image={offer.image}
        breadcrumbs={[
          { label: "Offers", href: "/offers" },
          { label: offer.name },
        ]}
        badge={
          <Badge className="bg-cta-gradient text-cta-foreground border-0 px-4 py-1.5 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 mx-auto w-fit shadow-cta">
            <Flame className="w-3.5 h-3.5" /> Hot Offer
          </Badge>
        }
      />

      <FlightSearchBanner show={offer.show_flight_form} />

      <section className="py-12 md:py-16 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main */}
          <article className="lg:col-span-2 space-y-6">
            {/* Image + Title + Content Card */}
            <div className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden">
              {offer.image && (
                <img
                  src={offer.image}
                  alt={offer.name}
                  className="w-full h-auto max-h-[480px] object-cover"
                  loading="eager"
                />
              )}
              <div className="p-6 md:p-10">
                <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground leading-tight mb-4">
                  {offer.name}
                </h1>
                {offer.short_description && (
                  <p className="text-lg text-muted-foreground mb-4">{offer.short_description}</p>
                )}

                {/* Coupon Code */}
                {offer.coupon_code && (
                  <div className="p-5 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Tag className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Use Coupon Code</p>
                        <p className="text-xl font-extrabold text-primary tracking-widest">{offer.coupon_code}</p>
                      </div>
                    </div>
                    <Button onClick={handleCopy} variant="outline" className="rounded-xl gap-2 border-primary/30 hover:bg-primary hover:text-primary-foreground transition-all">
                      {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Code</>}
                    </Button>
                  </div>
                )}

                {offer.long_description && (
                  <>
                    <hr className="border-border/60 mb-6" />
                    <div
                      className="prose prose-lg max-w-none
                        prose-headings:font-display prose-headings:text-foreground
                        prose-p:text-foreground/85 prose-p:leading-relaxed
                        prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                        prose-img:rounded-xl prose-img:shadow-md
                        rich-content"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(offer.long_description) }}
                    />
                  </>
                )}
              </div>
            </div>

            {/* CTA & Share */}
            <div className="bg-card rounded-2xl border border-border/60 shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-center gap-3 flex-wrap">
                {offer.offer_url && (
                  <a href={offer.offer_url} target="_blank" rel="noopener noreferrer">
                    <Button size="lg" className="rounded-xl bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-105 transition-all gap-2 font-bold">
                      <ExternalLink className="w-4 h-4" /> Apply Now
                    </Button>
                  </a>
                )}
                <Link to="/contact">
                  <Button size="lg" variant="outline" className="rounded-xl gap-2 font-semibold">
                    Contact Us
                  </Button>
                </Link>
              </div>
              <div className="flex-shrink-0">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Share</p>
                <ShareButtons url={shareUrl} title={offer.name} />
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <ContentSidebar
            type="offer"
            categories={categories}
            recentItems={recentOffers.map((o) => ({
              id: o.id,
              title: o.name,
              slug: o.slug,
              image: o.image,
              date: o.created_at,
            }))}
            basePath=""
            highlightBox={{ title: "Active Offers", count: activeCount }}
          />
        </div>
      </section>

      <FlightSearchBanner show={offer.show_flight_form} />
    </Layout>
  );
}
