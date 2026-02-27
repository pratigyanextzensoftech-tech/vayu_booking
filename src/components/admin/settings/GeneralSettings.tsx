import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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
    contact_phone: settings.contact_phone || "",
    contact_email: settings.contact_email || "",
    contact_address: settings.contact_address || "",
    business_hours: settings.business_hours || "",
    iata_code: settings.iata_code || "",
    iata_url: settings.iata_url || "",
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

      <h2 className="text-lg font-semibold text-foreground pt-2">Contact Information</h2>
      <p className="text-sm text-muted-foreground">This info will appear in the website header and footer.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Phone Number</Label>
          <Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="+91 12345 67890" />
        </div>
        <div className="space-y-1.5">
          <Label>Email Address</Label>
          <Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="info@example.com" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Address</Label>
          <Input value={form.contact_address} onChange={(e) => setForm({ ...form, contact_address: e.target.value })} placeholder="123, Street Name, City - 110001, Country" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Business Hours</Label>
          <Input value={form.business_hours} onChange={(e) => setForm({ ...form, business_hours: e.target.value })} placeholder="Mon–Sat: 9 AM – 7 PM, Sun: 10 AM – 4 PM" />
        </div>
        <div className="space-y-1.5">
          <Label>IATA Code</Label>
          <Input value={form.iata_code} onChange={(e) => setForm({ ...form, iata_code: e.target.value })} placeholder="e.g. IATA-2015-IN" />
        </div>
        <div className="space-y-1.5">
          <Label>IATA Website URL</Label>
          <Input value={form.iata_url} onChange={(e) => setForm({ ...form, iata_url: e.target.value })} placeholder="https://www.iata.org/" />
        </div>
      </div>

      <h2 className="text-lg font-semibold text-foreground pt-2">Header & Footer</h2>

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
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  );
}
