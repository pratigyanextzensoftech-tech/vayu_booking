import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SeoDefaults = {
  default_meta_title: string;
  default_meta_description: string;
  og_image: string;
};

let cached: SeoDefaults | null = null;

export function useSeoDefaults() {
  const [seo, setSeo] = useState<SeoDefaults | null>(cached);

  useEffect(() => {
    if (cached) return;
    (async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", ["default_meta_title", "default_meta_description", "og_image"]);
      const map: Record<string, string> = {};
      data?.forEach((r) => { if (r.value) map[r.key] = r.value; });
      const result: SeoDefaults = {
        default_meta_title: map.default_meta_title || "",
        default_meta_description: map.default_meta_description || "",
        og_image: map.og_image || "",
      };
      cached = result;
      setSeo(result);
    })();
  }, []);

  return seo;
}
