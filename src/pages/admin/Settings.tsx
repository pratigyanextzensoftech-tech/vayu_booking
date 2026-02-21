import { Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Settings</h1>
      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <SettingsIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
        <p className="text-muted-foreground font-medium">Settings module coming soon</p>
        <p className="text-sm text-muted-foreground mt-1">Site configuration, email templates, and more.</p>
      </div>
    </div>
  );
}
