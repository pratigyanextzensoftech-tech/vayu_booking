import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Facebook, Instagram, Twitter, Linkedin, Youtube, MessageCircle } from "lucide-react";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

const SOCIAL_FIELDS = [
  { key: "social_facebook", label: "Facebook URL", icon: Facebook, placeholder: "https://facebook.com/..." },
  { key: "social_instagram", label: "Instagram URL", icon: Instagram, placeholder: "https://instagram.com/..." },
  { key: "social_twitter", label: "Twitter (X) URL", icon: Twitter, placeholder: "https://x.com/..." },
  { key: "social_linkedin", label: "LinkedIn URL", icon: Linkedin, placeholder: "https://linkedin.com/..." },
  { key: "social_youtube", label: "YouTube URL", icon: Youtube, placeholder: "https://youtube.com/..." },
  { key: "social_whatsapp", label: "WhatsApp Number / Link", icon: MessageCircle, placeholder: "https://wa.me/91..." },
];

export default function SocialMediaSettings({ settings, onSave }: Props) {
  const [form, setForm] = useState(() => {
    const init: Record<string, string> = {};
    SOCIAL_FIELDS.forEach(({ key }) => {
      init[key] = settings[key] || "";
      init[key + "_enabled"] = settings[key + "_enabled"] ?? "true";
    });
    return init;
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Social Media Links</h2>

      <div className="space-y-4">
        {SOCIAL_FIELDS.map(({ key, label, icon: Icon, placeholder }) => (
          <div key={key} className="flex items-center gap-3 border border-border rounded-xl p-3">
            <Icon className="w-5 h-5 text-muted-foreground shrink-0" />
            <div className="flex-1 space-y-1">
              <Label className="text-xs">{label}</Label>
              <Input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                className="h-9"
              />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] text-muted-foreground">Show</span>
              <Switch
                checked={form[key + "_enabled"] === "true"}
                onCheckedChange={(v) => setForm({ ...form, [key + "_enabled"]: v ? "true" : "false" })}
              />
            </div>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Social Media"}
      </Button>
    </div>
  );
}
