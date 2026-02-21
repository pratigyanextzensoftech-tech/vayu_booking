import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

type MenuItem = {
  id: string;
  menu_id: string;
  parent_id: string | null;
  label: string;
  url: string;
  target: string;
  sort_order: number;
};

type MenuWithItems = {
  id: string;
  name: string;
  location: string | null;
  items: MenuItem[];
};

export function useMenus() {
  const [menus, setMenus] = useState<MenuWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data: menuRows } = await supabase.from("menus").select("*").order("name");
      const { data: itemRows } = await supabase.from("menu_items").select("*").order("sort_order");

      if (menuRows) {
        const result: MenuWithItems[] = menuRows.map((m) => ({
          ...m,
          items: (itemRows ?? []).filter((i) => i.menu_id === m.id),
        }));
        setMenus(result);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  const getMenuByLocation = (location: string) =>
    menus.find((m) => m.location === location) ?? null;

  const getTopItems = (menu: MenuWithItems) =>
    menu.items.filter((i) => !i.parent_id);

  const getChildren = (menu: MenuWithItems, parentId: string) =>
    menu.items.filter((i) => i.parent_id === parentId);

  return { menus, loading, getMenuByLocation, getTopItems, getChildren };
}
