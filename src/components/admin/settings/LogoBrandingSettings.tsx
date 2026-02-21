import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
  refetch: () => Promise<void>;
}

function ImageUploadField({ label, settingKey, currentUrl, onUploaded }: {
  label: string;
  settingKey: string;
  currentUrl: string;
  onUploaded: (key: string, url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${settingKey}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("site-assets")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast.error("Upload failed: " + uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
    const url = data.publicUrl + "?t=" + Date.now();
    onUploaded(settingKey, url);
    setUploading(false);
    toast.success(`${label} uploaded`);
  };

  const handleRemove = () => {
    onUploaded(settingKey, "");
  };

  return (
    <div className="space-y-2 border border-border rounded-xl p-4">
      <Label>{label}</Label>
      {currentUrl ? (
        <div className="relative inline-block">
          <img src={currentUrl} alt={label} className="h-20 max-w-[200px] object-contain rounded-lg border border-border bg-muted p-1" />
          <div className="flex gap-2 mt-2">
            <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
              Replace
            </Button>
            <Button size="sm" variant="destructive" onClick={handleRemove}>
              <X className="w-3 h-3 mr-1" /> Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-6 cursor-pointer hover:bg-muted/50 transition-colors"
        >
          <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Click to upload</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
      {uploading && <p className="text-xs text-muted-foreground">Uploading...</p>}
    </div>
  );
}

export default function LogoBrandingSettings({ settings, onSave, refetch }: Props) {
  const [urls, setUrls] = useState({
    site_logo: settings.site_logo || "",
    footer_logo: settings.footer_logo || "",
    favicon: settings.favicon || "",
  });

  const handleUploaded = (key: string, url: string) => {
    setUrls((prev) => ({ ...prev, [key]: url }));
  };

  const handleSave = async () => {
    const ok = await onSave(urls);
    if (ok) await refetch();
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Logo & Branding</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <ImageUploadField label="Site Logo" settingKey="site_logo" currentUrl={urls.site_logo} onUploaded={handleUploaded} />
        <ImageUploadField label="Footer Logo" settingKey="footer_logo" currentUrl={urls.footer_logo} onUploaded={handleUploaded} />
        <ImageUploadField label="Favicon" settingKey="favicon" currentUrl={urls.favicon} onUploaded={handleUploaded} />
      </div>

      <Button onClick={handleSave}>Save Branding</Button>
    </div>
  );
}
