import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X, Plus, Mail, Send, Server, Eye, EyeOff } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  const [senderEmail, setSenderEmail] = useState(settings.sender_email || "");
  const [senderName, setSenderName] = useState(settings.sender_name || "");
  const [smtpHost, setSmtpHost] = useState(settings.smtp_host || "smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState(settings.smtp_port || "465");
  const [smtpUsername, setSmtpUsername] = useState(settings.smtp_username || "");
  const [smtpPassword, setSmtpPassword] = useState(settings.smtp_password || "");
  const [smtpEncryption, setSmtpEncryption] = useState(settings.smtp_encryption || "tls");
  const [showPassword, setShowPassword] = useState(false);
  const [leadEmails, setLeadEmails] = useState<string[]>(parseEmails(settings.notification_emails_leads || ""));
  const [signatureEmails, setSignatureEmails] = useState<string[]>(parseEmails(settings.notification_emails_signature || ""));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave({
      sender_email: senderEmail,
      sender_name: senderName,
      smtp_host: smtpHost,
      smtp_port: smtpPort,
      smtp_username: smtpUsername,
      smtp_password: smtpPassword,
      smtp_encryption: smtpEncryption,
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
          Configure SMTP server, sender identity, and notification recipients.
        </p>
      </div>

      <div className="space-y-6">
        {/* SMTP Configuration */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-primary" /> SMTP Configuration
          </Label>
          <p className="text-xs text-muted-foreground">
            Enter your SMTP server details. For Gmail, use smtp.gmail.com with port 465 (TLS) and an App Password.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">SMTP Host</Label>
              <Input
                value={smtpHost}
                onChange={e => setSmtpHost(e.target.value)}
                placeholder="e.g. smtp.gmail.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">SMTP Port</Label>
              <Input
                value={smtpPort}
                onChange={e => setSmtpPort(e.target.value)}
                placeholder="e.g. 465"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">SMTP Username</Label>
              <Input
                value={smtpUsername}
                onChange={e => setSmtpUsername(e.target.value)}
                placeholder="e.g. your-email@gmail.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">SMTP Password / App Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={smtpPassword}
                  onChange={e => setSmtpPassword(e.target.value)}
                  placeholder="Enter app password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Encryption</Label>
              <Select value={smtpEncryption} onValueChange={setSmtpEncryption}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tls">TLS (Port 465)</SelectItem>
                  <SelectItem value="starttls">STARTTLS (Port 587)</SelectItem>
                  <SelectItem value="none">None (Port 25)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="border-t border-border" />

        {/* Sender Config */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-primary" /> Sender Identity
          </Label>
          <p className="text-xs text-muted-foreground">
            Set the "From" name and email for all outgoing notification emails.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Sender Name</Label>
              <Input
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                placeholder="e.g. Vayubooking LLC"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Sender Email</Label>
              <Input
                type="email"
                value={senderEmail}
                onChange={e => setSenderEmail(e.target.value)}
                placeholder="e.g. no-reply@vayubooking.com"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-border" />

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
