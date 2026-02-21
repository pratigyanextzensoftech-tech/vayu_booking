import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export default function SeoSettings({ settings, onSave, refetch }: Props) {
  const [form, setForm] = useState({
    default_meta_title: settings.default_meta_title || "",
    default_meta_description: settings.default_meta_description || "",
    og_image: settings.og_image || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUploadOG = async (file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `og-image.${ext}`;
    const { error } = await supabase.storage.from("site-assets").upload(path, file, { upsert: true });
    if (error) {
      toast.error("Upload failed");
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
    setForm((prev) => ({ ...prev, og_image: data.publicUrl + "?t=" + Date.now() }));
    setUploading(false);
    toast.success("OG image uploaded");
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await onSave(form);
    if (ok) await refetch();
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">SEO Default Settings</h2>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Default Meta Title</Label>
          <Input
            value={form.default_meta_title}
            onChange={(e) => setForm({ ...form, default_meta_title: e.target.value })}
            placeholder="My Website - Best Travel Agency"
            maxLength={60}
          />
          <p className="text-xs text-muted-foreground">{form.default_meta_title.length}/60 characters</p>
        </div>

        <div className="space-y-1.5">
          <Label>Default Meta Description</Label>
          <Textarea
            value={form.default_meta_description}
            onChange={(e) => setForm({ ...form, default_meta_description: e.target.value })}
            placeholder="Describe your website for search engines..."
            maxLength={160}
            rows={3}
          />
          <p className="text-xs text-muted-foreground">{form.default_meta_description.length}/160 characters</p>
        </div>

        <div className="space-y-2">
          <Label>Open Graph Image</Label>
          {form.og_image ? (
            <div className="relative inline-block">
              <img src={form.og_image} alt="OG Image" className="h-32 max-w-[400px] object-cover rounded-lg border border-border" />
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>Replace</Button>
                <Button size="sm" variant="destructive" onClick={() => setForm({ ...form, og_image: "" })}>
                  <X className="w-3 h-3 mr-1" /> Remove
                </Button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => inputRef.current?.click()}
              className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Upload OG Image (1200×630 recommended)</span>
            </div>
          )}
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUploadOG(f);
            e.target.value = "";
          }} />
          {uploading && <p className="text-xs text-muted-foreground">Uploading...</p>}
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save SEO Settings"}
      </Button>
    </div>
  );
}
