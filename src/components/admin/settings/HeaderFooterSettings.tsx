import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

export default function HeaderFooterSettings({ settings, onSave }: Props) {
  const [form, setForm] = useState({
    header_script: settings.header_script || "",
    body_script: settings.body_script || "",
    footer_script: settings.footer_script || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Header & Footer Scripts</h2>
      <p className="text-sm text-muted-foreground">
        Add custom scripts (e.g. Google Analytics, Meta Pixel, chat widgets) to the header or footer of your website.
      </p>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Header Script</Label>
          <Textarea
            value={form.header_script}
            onChange={(e) => setForm({ ...form, header_script: e.target.value })}
            placeholder={'<script>...</script> or <meta .../>'}
            rows={5}
            className="font-mono text-xs"
          />
          <p className="text-xs text-muted-foreground">Injected inside the &lt;head&gt; tag of every page.</p>
        </div>
        <div className="space-y-1.5">
          <Label>Body Script</Label>
          <Textarea
            value={form.body_script}
            onChange={(e) => setForm({ ...form, body_script: e.target.value })}
            placeholder={'<script>...</script>'}
            rows={5}
            className="font-mono text-xs"
          />
          <p className="text-xs text-muted-foreground">Injected right after the opening &lt;body&gt; tag of every page.</p>
        </div>
        <div className="space-y-1.5">
          <Label>Footer Script</Label>
          <Textarea
            value={form.footer_script}
            onChange={(e) => setForm({ ...form, footer_script: e.target.value })}
            placeholder={'<script>...</script>'}
            rows={5}
            className="font-mono text-xs"
          />
          <p className="text-xs text-muted-foreground">Injected before the closing &lt;/body&gt; tag of every page.</p>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Scripts"}
      </Button>
    </div>
  );
}
