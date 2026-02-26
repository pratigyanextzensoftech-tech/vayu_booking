import PermissionSettings from "@/components/admin/settings/PermissionSettings";

export default function Permissions() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Permissions</h1>
      <PermissionSettings />
    </div>
  );
}
