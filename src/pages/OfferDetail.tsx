import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import NotFound from "./NotFound";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Home, Tag, ExternalLink, Copy, Check, Flame } from "lucide-react";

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
};

export default function OfferDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetch = async () => {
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
      } else {
        setOffer(data);
      }
      setLoading(false);
    };
    fetch();
  }, [slug]);

  const handleCopy = () => {
    if (offer?.coupon_code) {
      navigator.clipboard.writeText(offer.coupon_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="pt-20">
          <Skeleton className="w-full h-64 md:h-80" />
          <div className="container-site py-10 space-y-4 max-w-4xl">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </Layout>
    );
  }

  if (notFound || !offer) return <NotFound />;

  return (
    <Layout title={offer.name} description={offer.short_description || undefined}>
      {/* Hero */}
      <section className="relative bg-brand-gradient pt-28 pb-16 md:pt-32 md:pb-20 overflow-hidden">
        {offer.image && (
          <img src={offer.image} alt={offer.name} className="absolute inset-0 w-full h-full object-cover opacity-15" />
        )}
        <div className="relative container-site text-center max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge className="bg-cta-gradient text-cta-foreground border-0 px-3 py-1 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Hot Offer
            </Badge>
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-3 animate-fade-in-up">{offer.name}</h1>
          {offer.short_description && (
            <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">{offer.short_description}</p>
          )}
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
              <BreadcrumbLink asChild><Link to="/offers">Offers</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="line-clamp-1 max-w-[200px]">{offer.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Content */}
      <section className="pb-16 md:pb-24 bg-background">
        <div className="container-site max-w-4xl">
          {offer.image && (
            <div className="rounded-2xl overflow-hidden mb-8 shadow-md">
              <img src={offer.image} alt={offer.name} className="w-full h-auto object-cover max-h-[480px]" />
            </div>
          )}

          {/* Coupon Code */}
          {offer.coupon_code && (
            <div className="mb-8 p-5 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Tag className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Coupon Code</p>
                  <p className="text-xl font-bold text-primary tracking-widest">{offer.coupon_code}</p>
                </div>
              </div>
              <Button onClick={handleCopy} variant="outline" className="rounded-xl gap-2">
                {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Code</>}
              </Button>
            </div>
          )}

          {/* Long Description */}
          {offer.long_description && (
            <div className="prose prose-lg max-w-none prose-headings:font-display prose-a:text-primary mb-10" dangerouslySetInnerHTML={{ __html: offer.long_description }} />
          )}

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {offer.offer_url && (
              <a href={offer.offer_url} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="rounded-xl bg-cta-gradient text-cta-foreground shadow-cta hover:shadow-lg hover:scale-105 transition-all gap-2 text-base px-8">
                  <ExternalLink className="w-4 h-4" /> Apply Now
                </Button>
              </a>
            )}
            <Link to="/contact">
              <Button size="lg" variant="outline" className="rounded-xl gap-2 text-base px-8">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
