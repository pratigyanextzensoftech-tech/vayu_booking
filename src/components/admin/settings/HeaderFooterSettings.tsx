import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

export default function HeaderFooterSettings({ settings, onSave }: Props) {
  const [form, setForm] = useState({
    footer_copyright: settings.footer_copyright || "© 2026 All rights reserved.",
    header_cta_text: settings.header_cta_text || "",
    header_cta_link: settings.header_cta_link || "",
    header_cta_enabled: settings.header_cta_enabled ?? "true",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Header & Footer</h2>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Footer Copyright Text</Label>
          <Input
            value={form.footer_copyright}
            onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
            placeholder="© 2026 Company Name"
          />
        </div>

        <div className="border border-border rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">Header CTA Button</Label>
            <Switch
              checked={form.header_cta_enabled === "true"}
              onCheckedChange={(v) => setForm({ ...form, header_cta_enabled: v ? "true" : "false" })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">CTA Text</Label>
              <Input
                value={form.header_cta_text}
                onChange={(e) => setForm({ ...form, header_cta_text: e.target.value })}
                placeholder="Get a Quote"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">CTA Link</Label>
              <Input
                value={form.header_cta_link}
                onChange={(e) => setForm({ ...form, header_cta_link: e.target.value })}
                placeholder="/contact"
              />
            </div>
          </div>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Header & Footer"}
      </Button>
    </div>
  );
}
