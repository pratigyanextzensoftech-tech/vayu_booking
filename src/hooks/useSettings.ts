import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type SettingsMap = Record<string, string>;

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");
      console.log(data)
    if (error) {
      console.error("Error fetching settings:", error);
    } else {
      const map: SettingsMap = {};
      data?.forEach((row: { key: string; value: string | null }) => {
        map[row.key] = row.value ?? "";
      });
      setSettings(map);
          console.log(map)

    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSetting = async (key: string, value: string) => {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value }, { onConflict: "key" });
    if (error) {
      toast.error(`Failed to save ${key}`);
      return false;
    }
    setSettings((prev) => ({ ...prev, [key]: value }));
    return true;
  };

  const saveMultiple = async (entries: Record<string, string>) => {
    const rows = Object.entries(entries).map(([key, value]) => ({ key, value }));
    const { error } = await supabase
      .from("site_settings")
      .upsert(rows, { onConflict: "key" });
    if (error) {
      toast.error("Failed to save settings");
      return false;
    }
    setSettings((prev) => ({ ...prev, ...entries }));
    toast.success("Settings saved successfully");
    return true;
  };

  return { settings, loading, saveSetting, saveMultiple, refetch: fetchSettings };
}
