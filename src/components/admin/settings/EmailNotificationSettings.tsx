import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Plus, Mail } from "lucide-react";

interface Props {
  settings: Record<string, string>;
  onSave: (entries: Record<string, string>) => Promise<boolean>;
}

function parseEmails(val: string): string[] {
  if (!val) return [];
  return val.split(",").map(e => e.trim()).filter(Boolean);
}

function EmailTagInput({
  label,
  description,
  emails,
  onChange,
}: {
  label: string;
  description: string;
  emails: string[];
  onChange: (emails: string[]) => void;
}) {
  const [input, setInput] = useState("");

  const addEmail = () => {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return;
    if (emails.includes(trimmed)) return;
    onChange([...emails, trimmed]);
    setInput("");
  };

  const removeEmail = (email: string) => {
    onChange(emails.filter(e => e !== email));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addEmail();
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      <p className="text-xs text-muted-foreground">{description}</p>

      {emails.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {emails.map(email => (
            <span
              key={email}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
            >
              <Mail className="w-3 h-3" />
              {email}
              <button
                type="button"
                onClick={() => removeEmail(email)}
                className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          type="email"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter email and press Enter"
          className="flex-1"
        />
        <Button type="button" variant="outline" size="sm" onClick={addEmail} className="gap-1.5">
          <Plus className="w-4 h-4" /> Add
        </Button>
      </div>
    </div>
  );
}

export default function EmailNotificationSettings({ settings, onSave }: Props) {
  const [leadEmails, setLeadEmails] = useState<string[]>(parseEmails(settings.notification_emails_leads || ""));
  const [signatureEmails, setSignatureEmails] = useState<string[]>(parseEmails(settings.notification_emails_signature || ""));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave({
      notification_emails_leads: leadEmails.join(","),
      notification_emails_signature: signatureEmails.join(","),
    });
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Mail className="w-5 h-5 text-primary" /> Email Notifications
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure which email addresses receive notifications for each type of submission.
        </p>
      </div>

      <div className="space-y-6">
        <EmailTagInput
          label="Lead / Enquiry Emails"
          description="These emails will receive notifications when a new lead or enquiry is submitted (Flights, Holidays, Visa, Hotels, Contact)."
          emails={leadEmails}
          onChange={setLeadEmails}
        />

        <div className="border-t border-border" />

        <EmailTagInput
          label="Signature Form Emails"
          description="These emails will receive notifications when a new credit card authorization / signature form is submitted."
          emails={signatureEmails}
          onChange={setSignatureEmails}
        />
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Email Settings"}
      </Button>
    </div>
  );
}
