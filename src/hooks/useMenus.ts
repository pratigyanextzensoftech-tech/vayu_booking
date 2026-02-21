import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export type MenuItem = {
  id: string;
  menu_id: string;
  parent_id: string | null;
  label: string;
  url: string;
  target: string;
  sort_order: number;
  icon: string | null;
  source_type: string;
  source_id: string | null;
};

export type MenuWithItems = {
  id: string;
  name: string;
  location: string | null;
  items: MenuItem[];
};

export function useMenus() {
  const [menus, setMenus] = useState<MenuWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenus = async () => {
      const { data: menuRows } = await supabase.from("menus").select("*").order("name");
      const { data: itemRows } = await supabase.from("menu_items").select("*").order("sort_order");

      if (menuRows) {
        const result: MenuWithItems[] = menuRows.map((m) => ({
          ...m,
          items: ((itemRows ?? []) as MenuItem[]).filter((i) => i.menu_id === m.id),
        }));
        setMenus(result);
      }
      setLoading(false);
    };
    fetchMenus();
  }, []);

  const getMenuByLocation = (location: string) =>
    menus.find((m) => m.location === location) ?? null;

  const getTopItems = (menu: MenuWithItems) =>
    menu.items.filter((i) => !i.parent_id).sort((a, b) => a.sort_order - b.sort_order);

  const getChildren = (menu: MenuWithItems, parentId: string) =>
    menu.items.filter((i) => i.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);

  return { menus, loading, getMenuByLocation, getTopItems, getChildren };
}
