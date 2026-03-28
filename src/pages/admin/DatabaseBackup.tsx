import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Database, Download, Trash2, FileJson, FileSpreadsheet, FileCode,
  RefreshCw, HardDrive, Clock, Loader2
} from "lucide-react";

const ALL_TABLES = [
  "pages", "blogs", "blog_categories", "blog_sub_categories",
  "offers", "offer_categories", "testimonials", "enquiries",
  "menus", "menu_items", "site_settings", "role_permissions",
  "signature_forms", "signature_audit_logs", "profiles", "user_roles",
  "airports", "bookings", "currency_rates", "referral_transactions", "referral_settings",
];

const formatIcons: Record<string, any> = {
  sql: FileCode,
  mysql: FileCode,
  csv: FileSpreadsheet,
  json: FileJson,
};

const formatColors: Record<string, string> = {
  sql: "bg-blue-100 text-blue-700",
  mysql: "bg-purple-100 text-purple-700",
  csv: "bg-green-100 text-green-700",
  json: "bg-amber-100 text-amber-700",
};

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export default function DatabaseBackup() {
  const [format, setFormat] = useState("json");
  const [scope, setScope] = useState<"full" | "specific">("full");
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [backups, setBackups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBackups = async () => {
    const { data, error } = await supabase
      .from("backups")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setBackups(data);
    setLoading(false);
  };

  useEffect(() => { fetchBackups(); }, []);

  const toggleTable = (table: string) => {
    setSelectedTables((prev) =>
      prev.includes(table) ? prev.filter((t) => t !== table) : [...prev, table]
    );
  };

  const handleGenerate = async () => {
    if (scope === "specific" && selectedTables.length === 0) {
      toast.error("Please select at least one table");
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-backup", {
        body: { format, tables: scope === "full" ? [] : selectedTables },
      });
      if (error) throw error;
      toast.success(`Backup generated: ${data.file_name}`);
      fetchBackups();
    } catch (err: any) {
      toast.error(err.message || "Failed to generate backup");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (backup: any) => {
    try {
      const { data, error } = await supabase.storage
        .from("backups")
        .download(backup.storage_path);
      if (error) throw error;
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = backup.file_name;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Download started");
    } catch {
      toast.error("Download failed");
    }
  };

  const handleDelete = async (backup: any) => {
    const result = await Swal.fire({
      title: "Delete Backup?",
      text: `Are you sure you want to delete "${backup.file_name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "hsl(0, 84%, 60%)",
      confirmButtonText: "Yes, delete it",
    });
    if (!result.isConfirmed) return;
    try {
      await supabase.storage.from("backups").remove([backup.storage_path]);
      await supabase.from("backups").delete().eq("id", backup.id);
      setBackups((prev) => prev.filter((b) => b.id !== backup.id));
      toast.success("Backup deleted");
    } catch {
      toast.error("Failed to delete backup");
    }
  };

  const lastBackup = backups[0];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
        <Database className="w-6 h-6" /> Database Backup
      </h1>

      {/* Generate Backup Card */}
      <Card className="p-6 space-y-5">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-primary" /> Generate New Backup
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Format */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Export Format</label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sql">SQL (.sql) – PostgreSQL Export</SelectItem>
                <SelectItem value="mysql">MySQL (.sql) – MySQL Compatible</SelectItem>
                <SelectItem value="csv">CSV (.csv) – Table-wise</SelectItem>
                <SelectItem value="json">JSON (.json) – Structured</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Scope */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Backup Scope</label>
            <Select value={scope} onValueChange={(v) => setScope(v as "full" | "specific")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Database</SelectItem>
                <SelectItem value="specific">Specific Tables</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table Selection */}
        {scope === "specific" && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Tables</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {ALL_TABLES.map((table) => (
                <label
                  key={table}
                  className="flex items-center gap-2 p-2 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors text-sm"
                >
                  <Checkbox
                    checked={selectedTables.includes(table)}
                    onCheckedChange={() => toggleTable(table)}
                  />
                  <span className="truncate">{table}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <Button onClick={handleGenerate} disabled={generating} className="gap-2">
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {generating ? "Generating..." : "Generate Backup"}
        </Button>

        {/* Last Backup Info */}
        {lastBackup && (
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-t pt-4">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Last Backup: {new Date(lastBackup.created_at).toLocaleString()}
            </span>
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-4 h-4" />
              Size: {formatBytes(lastBackup.file_size || 0)}
            </span>
          </div>
        )}
      </Card>

      {/* Backup History */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" /> Backup History
        </h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : backups.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No backups found. Generate your first backup above.</p>
        ) : (
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Date Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {backups.map((b) => {
                  const Icon = formatIcons[b.format] || FileCode;
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium flex items-center gap-2">
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate max-w-[200px]">{b.file_name}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={formatColors[b.format]}>
                          {b.format?.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatBytes(b.file_size || 0)}</TableCell>
                      <TableCell>{new Date(b.created_at).toLocaleString()}</TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button size="sm" variant="outline" onClick={() => handleDownload(b)} className="gap-1">
                          <Download className="w-3.5 h-3.5" /> Download
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(b)} className="text-destructive hover:text-destructive gap-1">
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
