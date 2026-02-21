import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

const TIMEZONES = [
  "Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "America/New_York",
  "America/Los_Angeles", "Europe/London", "Europe/Paris", "Asia/Tokyo",
  "Australia/Sydney", "UTC",
];

export default function GeneralSettings({ settings, onSave }: Props) {
  const [form, setForm] = useState({
    site_name: settings.site_name || "",
    site_tagline: settings.site_tagline || "",
    admin_email: settings.admin_email || "",
    timezone: settings.timezone || "Asia/Kolkata",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">General Settings</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Website Name</Label>
          <Input value={form.site_name} onChange={(e) => setForm({ ...form, site_name: e.target.value })} placeholder="My Website" />
        </div>
        <div className="space-y-1.5">
          <Label>Website Tagline</Label>
          <Input value={form.site_tagline} onChange={(e) => setForm({ ...form, site_tagline: e.target.value })} placeholder="Your tagline here" />
        </div>
        <div className="space-y-1.5">
          <Label>Admin Email</Label>
          <Input type="email" value={form.admin_email} onChange={(e) => setForm({ ...form, admin_email: e.target.value })} placeholder="admin@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label>Timezone</Label>
          <Select value={form.timezone} onValueChange={(v) => setForm({ ...form, timezone: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz} value={tz}>{tz}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
