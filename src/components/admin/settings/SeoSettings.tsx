import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, X, Search, Globe, BarChart3, Share2, Code, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
  refetch: () => Promise<void>;
}

const SECTION_HEADER = "text-sm font-semibold text-[hsl(174,42%,41%)] uppercase tracking-wider flex items-center gap-2 pt-4 pb-1";

export default function SeoSettings({ settings, onSave, refetch }: Props) {
  const [form, setForm] = useState({
    default_meta_title: settings.default_meta_title || "",
    default_meta_description: settings.default_meta_description || "",
    default_meta_keywords: settings.default_meta_keywords || "",
    og_image: settings.og_image || "",
    og_site_name: settings.og_site_name || "",
    twitter_handle: settings.twitter_handle || "",
    google_site_verification: settings.google_site_verification || "",
    bing_site_verification: settings.bing_site_verification || "",
    google_analytics_id: settings.google_analytics_id || "",
    google_tag_manager_id: settings.google_tag_manager_id || "",
    schema_org_name: settings.schema_org_name || "",
    schema_org_logo: settings.schema_org_logo || "",
    schema_org_url: settings.schema_org_url || "",
    schema_org_phone: settings.schema_org_phone || "",
    schema_org_email: settings.schema_org_email || "",
    robots_default: settings.robots_default || "index, follow",
    sitemap_url: settings.sitemap_url || "",
    canonical_base_url: settings.canonical_base_url || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const ogInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const set = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleUpload = async (file: File, path: string, key: string) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const filePath = `${path}.${ext}`;
    const { error } = await supabase.storage.from("site-assets").upload(filePath, file, { upsert: true });
    if (error) {
      toast.error("Upload failed");
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("site-assets").getPublicUrl(filePath);
    set(key, data.publicUrl + "?t=" + Date.now());
    setUploading(false);
    toast.success("Image uploaded");
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await onSave(form);
    if (ok) await refetch();
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <h2 className="text-lg font-semibold text-foreground">SEO Settings</h2>

      {/* ── Meta Defaults ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><Search className="w-4 h-4" /> Meta Defaults</p>

        <div className="space-y-1.5">
          <Label>Default Meta Title</Label>
          <Input value={form.default_meta_title} onChange={(e) => set("default_meta_title", e.target.value)} placeholder="My Website - Best Travel Agency" maxLength={60} />
          <p className="text-xs text-muted-foreground">{form.default_meta_title.length}/60 characters</p>
        </div>

        <div className="space-y-1.5">
          <Label>Default Meta Description</Label>
          <Textarea value={form.default_meta_description} onChange={(e) => set("default_meta_description", e.target.value)} placeholder="Describe your website for search engines..." maxLength={160} rows={3} />
          <p className="text-xs text-muted-foreground">{form.default_meta_description.length}/160 characters</p>
        </div>

        <div className="space-y-1.5">
          <Label>Default Meta Keywords</Label>
          <Input value={form.default_meta_keywords} onChange={(e) => set("default_meta_keywords", e.target.value)} placeholder="flights, travel, booking, cheap flights" />
          <p className="text-xs text-muted-foreground">Comma-separated keywords</p>
        </div>

        <div className="space-y-1.5">
          <Label>Default Robots Meta</Label>
          <Input value={form.robots_default} onChange={(e) => set("robots_default", e.target.value)} placeholder="index, follow" />
          <p className="text-xs text-muted-foreground">e.g. index, follow / noindex, nofollow</p>
        </div>
      </div>

      {/* ── Open Graph / Social ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><Share2 className="w-4 h-4" /> Open Graph & Social</p>

        <div className="space-y-1.5">
          <Label>OG Site Name</Label>
          <Input value={form.og_site_name} onChange={(e) => set("og_site_name", e.target.value)} placeholder="Vayubooking" />
        </div>

        <div className="space-y-1.5">
          <Label>Twitter Handle</Label>
          <Input value={form.twitter_handle} onChange={(e) => set("twitter_handle", e.target.value)} placeholder="@vayubooking" />
        </div>

        <div className="space-y-2">
          <Label>Open Graph Image</Label>
          {form.og_image ? (
            <div className="relative inline-block">
              <img src={form.og_image} alt="OG Image" className="h-32 max-w-[400px] object-cover rounded-lg border border-border" />
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" onClick={() => ogInputRef.current?.click()}>Replace</Button>
                <Button size="sm" variant="destructive" onClick={() => set("og_image", "")}>
                  <X className="w-3 h-3 mr-1" /> Remove
                </Button>
              </div>
            </div>
          ) : (
            <div onClick={() => ogInputRef.current?.click()} className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:bg-muted/50 transition-colors">
              <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Upload OG Image (1200×630 recommended)</span>
            </div>
          )}
          <input ref={ogInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUpload(f, "og-image", "og_image");
            e.target.value = "";
          }} />
          {uploading && <p className="text-xs text-muted-foreground">Uploading...</p>}
        </div>
      </div>

      {/* ── Site Verification ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><Globe className="w-4 h-4" /> Site Verification</p>

        <div className="space-y-1.5">
          <Label>Google Site Verification</Label>
          <Input value={form.google_site_verification} onChange={(e) => set("google_site_verification", e.target.value)} placeholder="Google verification meta content value" />
          <p className="text-xs text-muted-foreground">Content value of google-site-verification meta tag</p>
        </div>

        <div className="space-y-1.5">
          <Label>Bing Site Verification</Label>
          <Input value={form.bing_site_verification} onChange={(e) => set("bing_site_verification", e.target.value)} placeholder="Bing verification meta content value" />
        </div>
      </div>

      {/* ── Analytics ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><BarChart3 className="w-4 h-4" /> Analytics & Tracking</p>

        <div className="space-y-1.5">
          <Label>Google Analytics ID</Label>
          <Input value={form.google_analytics_id} onChange={(e) => set("google_analytics_id", e.target.value)} placeholder="G-XXXXXXXXXX" />
        </div>

        <div className="space-y-1.5">
          <Label>Google Tag Manager ID</Label>
          <Input value={form.google_tag_manager_id} onChange={(e) => set("google_tag_manager_id", e.target.value)} placeholder="GTM-XXXXXXX" />
        </div>
      </div>

      {/* ── Schema / JSON-LD ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><Code className="w-4 h-4" /> Schema.org / JSON-LD</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Organization Name</Label>
            <Input value={form.schema_org_name} onChange={(e) => set("schema_org_name", e.target.value)} placeholder="Vayubooking" />
          </div>
          <div className="space-y-1.5">
            <Label>Website URL</Label>
            <Input value={form.schema_org_url} onChange={(e) => set("schema_org_url", e.target.value)} placeholder="https://vayubooking.com" />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone</Label>
            <Input value={form.schema_org_phone} onChange={(e) => set("schema_org_phone", e.target.value)} placeholder="+1 888-269-9567" />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input value={form.schema_org_email} onChange={(e) => set("schema_org_email", e.target.value)} placeholder="info@vayubooking.com" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Organization Logo</Label>
          {form.schema_org_logo ? (
            <div className="relative inline-block">
              <img src={form.schema_org_logo} alt="Org Logo" className="h-20 max-w-[200px] object-contain rounded-lg border border-border bg-background p-2" />
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" onClick={() => logoInputRef.current?.click()}>Replace</Button>
                <Button size="sm" variant="destructive" onClick={() => set("schema_org_logo", "")}>
                  <X className="w-3 h-3 mr-1" /> Remove
                </Button>
              </div>
            </div>
          ) : (
            <div onClick={() => logoInputRef.current?.click()} className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-6 cursor-pointer hover:bg-muted/50 transition-colors max-w-xs">
              <ImageIcon className="w-6 h-6 text-muted-foreground mb-1" />
              <span className="text-sm text-muted-foreground">Upload Logo</span>
            </div>
          )}
          <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUpload(f, "schema-logo", "schema_org_logo");
            e.target.value = "";
          }} />
        </div>
      </div>

      {/* ── URLs ── */}
      <div className="space-y-4">
        <p className={SECTION_HEADER}><FileText className="w-4 h-4" /> URLs & Indexing</p>

        <div className="space-y-1.5">
          <Label>Canonical Base URL</Label>
          <Input value={form.canonical_base_url} onChange={(e) => set("canonical_base_url", e.target.value)} placeholder="https://vayubooking.com" />
          <p className="text-xs text-muted-foreground">Used as the base for canonical tags on all pages</p>
        </div>

        <div className="space-y-1.5">
          <Label>Sitemap URL</Label>
          <Input value={form.sitemap_url} onChange={(e) => set("sitemap_url", e.target.value)} placeholder="https://vayubooking.com/sitemap.xml" />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className="mt-2">
        {saving ? "Saving..." : "Save SEO Settings"}
      </Button>
    </div>
  );
}
