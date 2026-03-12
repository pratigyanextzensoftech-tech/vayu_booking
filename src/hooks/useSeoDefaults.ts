import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SEO_KEYS = [
  "default_meta_title", "default_meta_description", "default_meta_keywords",
  "og_image", "og_site_name", "twitter_handle",
  "google_site_verification", "bing_site_verification",
  "google_analytics_id", "google_tag_manager_id",
  "schema_org_name", "schema_org_logo", "schema_org_url", "schema_org_phone", "schema_org_email",
  "robots_default", "sitemap_url", "canonical_base_url",
] as const;

export type SeoDefaults = Record<(typeof SEO_KEYS)[number], string>;

let cached: SeoDefaults | null = null;

export function useSeoDefaults() {
  const [seo, setSeo] = useState<SeoDefaults | null>(cached);

  useEffect(() => {
    if (cached) return;
    (async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", [...SEO_KEYS]);
      const map: Record<string, string> = {};
      data?.forEach((r) => { if (r.value) map[r.key] = r.value; });
      const result = {} as SeoDefaults;
      SEO_KEYS.forEach((k) => { result[k] = map[k] || ""; });
      cached = result;
      setSeo(result);
    })();
  }, []);

  return seo;
}
