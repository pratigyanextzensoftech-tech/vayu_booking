import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

export default function HomeHeroSettings({ settings, onSave }: Props) {
  const [form, setForm] = useState({
    hero_line1: settings.hero_line1 || "Book Flights to USA & Canada",
    hero_line2: settings.hero_line2 || "at Unbeatable Prices",
    hero_line3: settings.hero_line3 || "Compare live fares from global airlines & book instantly. Best deals on international flights guaranteed.",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Home Hero Section</h2>
      <p className="text-sm text-muted-foreground">Manage the 3 lines displayed on the homepage hero banner.</p>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Line 1 — Main Heading (white text)</Label>
          <Input
            value={form.hero_line1}
            onChange={(e) => setForm({ ...form, hero_line1: e.target.value })}
            placeholder="Book Flights to USA & Canada"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Line 2 — Accent Heading (orange text)</Label>
          <Input
            value={form.hero_line2}
            onChange={(e) => setForm({ ...form, hero_line2: e.target.value })}
            placeholder="at Unbeatable Prices"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Line 3 — Subtitle / Description</Label>
          <Textarea
            value={form.hero_line3}
            onChange={(e) => setForm({ ...form, hero_line3: e.target.value })}
            placeholder="Compare live fares from global airlines..."
            rows={3}
          />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
