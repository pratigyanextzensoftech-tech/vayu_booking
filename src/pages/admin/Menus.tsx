import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit, Trash2, GripVertical, ChevronDown, ChevronRight, Menu as MenuIcon } from "lucide-react";
import Swal from "sweetalert2";

type MenuRow = { id: string; name: string; location: string | null; created_at: string };
type MenuItem = {
  id: string; menu_id: string; parent_id: string | null;
  label: string; url: string; target: string; sort_order: number;
};

export default function Menus() {
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  // Menu form
  const [menuName, setMenuName] = useState("");
  const [menuLocation, setMenuLocation] = useState("");
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);

  // Item form
  const [itemLabel, setItemLabel] = useState("");
  const [itemUrl, setItemUrl] = useState("/");
  const [itemTarget, setItemTarget] = useState("_self");
  const [itemParent, setItemParent] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchMenus = async () => {
    setLoading(true);
    const { data } = await supabase.from("menus").select("*").order("name");
    if (data) { setMenus(data); if (!selectedMenu && data.length > 0) setSelectedMenu(data[0].id); }
    setLoading(false);
  };

  const fetchItems = async (menuId: string) => {
    const { data } = await supabase.from("menu_items").select("*").eq("menu_id", menuId).order("sort_order");
    if (data) setItems(data);
  };

  useEffect(() => { fetchMenus(); }, []);
  useEffect(() => { if (selectedMenu) fetchItems(selectedMenu); }, [selectedMenu]);

  const handleSaveMenu = async () => {
    if (!menuName.trim()) return;
    setSaving(true);
    if (editingMenuId) {
      await supabase.from("menus").update({ name: menuName.trim(), location: menuLocation || null }).eq("id", editingMenuId);
    } else {
      await supabase.from("menus").insert({ name: menuName.trim(), location: menuLocation || null });
    }
    setMenuName(""); setMenuLocation(""); setEditingMenuId(null); setSaving(false);
    fetchMenus();
  };

  const handleDeleteMenu = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Menu?", text: "All menu items will be deleted.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) {
      await supabase.from("menus").delete().eq("id", id);
      if (selectedMenu === id) setSelectedMenu(null);
      fetchMenus();
    }
  };

  const handleSaveItem = async () => {
    if (!itemLabel.trim() || !selectedMenu) return;
    setSaving(true);
    const payload = {
      menu_id: selectedMenu, label: itemLabel.trim(), url: itemUrl,
      target: itemTarget, parent_id: itemParent || null,
      sort_order: editingItemId ? items.find(i => i.id === editingItemId)?.sort_order ?? items.length : items.length,
    };

    if (editingItemId) {
      await supabase.from("menu_items").update(payload).eq("id", editingItemId);
    } else {
      await supabase.from("menu_items").insert(payload);
    }
    resetItemForm(); setSaving(false); fetchItems(selectedMenu);
  };

  const handleDeleteItem = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Item?", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed && selectedMenu) { await supabase.from("menu_items").delete().eq("id", id); fetchItems(selectedMenu); }
  };

  const editItem = (item: MenuItem) => {
    setEditingItemId(item.id); setItemLabel(item.label); setItemUrl(item.url);
    setItemTarget(item.target); setItemParent(item.parent_id ?? "");
  };

  const resetItemForm = () => {
    setEditingItemId(null); setItemLabel(""); setItemUrl("/"); setItemTarget("_self"); setItemParent("");
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= items.length || !selectedMenu) return;
    const arr = [...items];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    setItems(arr);
    // Update sort order
    await Promise.all(arr.map((item, i) => supabase.from("menu_items").update({ sort_order: i }).eq("id", item.id)));
  };

  const topItems = items.filter(i => !i.parent_id);
  const childrenOf = (parentId: string) => items.filter(i => i.parent_id === parentId);

  const sel = menus.find(m => m.id === selectedMenu);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Menus</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Menu list */}
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{editingMenuId ? "Edit Menu" : "New Menu"}</p>
            <input type="text" placeholder="Menu Name" value={menuName} onChange={e => setMenuName(e.target.value)} className="form-input text-sm" />
            <select value={menuLocation} onChange={e => setMenuLocation(e.target.value)} className="form-input text-sm">
              <option value="">No location</option>
              <option value="header">Header</option>
              <option value="footer">Footer</option>
            </select>
            <div className="flex gap-2">
              <button onClick={handleSaveMenu} disabled={saving} className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                {editingMenuId ? "Update" : "Create"}
              </button>
              {editingMenuId && <button onClick={() => { setEditingMenuId(null); setMenuName(""); setMenuLocation(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>}
            </div>
          </div>

          {loading ? <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> :
            menus.length === 0 ? <div className="text-center py-8 text-muted-foreground text-sm">No menus yet</div> :
            <div className="space-y-2">
              {menus.map(m => (
                <div key={m.id} onClick={() => setSelectedMenu(m.id)} className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer transition-all ${selectedMenu === m.id ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/30"}`}>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{m.name}</p>
                    {m.location && <span className="text-[10px] text-muted-foreground uppercase">{m.location}</span>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={e => { e.stopPropagation(); setEditingMenuId(m.id); setMenuName(m.name); setMenuLocation(m.location ?? ""); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={e => { e.stopPropagation(); handleDeleteMenu(m.id); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>

        {/* Right: Menu items */}
        <div className="lg:col-span-2">
          {!selectedMenu ? (
            <div className="text-center py-24 text-muted-foreground"><MenuIcon className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>Select or create a menu</p></div>
          ) : (
            <div className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">{editingItemId ? "Edit Item" : "Add Item"}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" placeholder="Label" value={itemLabel} onChange={e => setItemLabel(e.target.value)} className="form-input text-sm" />
                  <input type="text" placeholder="URL" value={itemUrl} onChange={e => setItemUrl(e.target.value)} className="form-input text-sm" />
                  <select value={itemTarget} onChange={e => setItemTarget(e.target.value)} className="form-input text-sm">
                    <option value="_self">Same Tab</option>
                    <option value="_blank">New Tab</option>
                  </select>
                  <select value={itemParent} onChange={e => setItemParent(e.target.value)} className="form-input text-sm">
                    <option value="">No Parent (Top Level)</option>
                    {items.filter(i => !i.parent_id && i.id !== editingItemId).map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
                  </select>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={handleSaveItem} disabled={saving} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {editingItemId ? "Update Item" : "Add Item"}
                  </button>
                  {editingItemId && <button onClick={resetItemForm} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>}
                </div>
              </div>

              {/* Items list */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Menu Items — {sel?.name}</p>
                {topItems.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">No items yet</p> :
                  <div className="space-y-2">
                    {topItems.map((item, idx) => (
                      <div key={item.id}>
                        <MenuItemRow item={item} idx={idx} total={topItems.length} onEdit={editItem} onDelete={handleDeleteItem} onMove={moveItem} allItems={items} />
                        {childrenOf(item.id).map(child => (
                          <div key={child.id} className="ml-8 mt-1">
                            <MenuItemRow item={child} idx={0} total={1} onEdit={editItem} onDelete={handleDeleteItem} onMove={() => {}} allItems={items} isChild />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                }
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MenuItemRow({ item, idx, total, onEdit, onDelete, onMove, allItems, isChild }: {
  item: MenuItem; idx: number; total: number;
  onEdit: (i: MenuItem) => void; onDelete: (id: string) => void;
  onMove: (idx: number, dir: -1 | 1) => void; allItems: MenuItem[]; isChild?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl border border-border bg-background ${isChild ? "border-dashed" : ""}`}>
      <div className="flex items-center gap-3">
        <GripVertical className="w-4 h-4 text-muted-foreground" />
        <div>
          <p className="text-sm font-semibold text-foreground">{item.label}</p>
          <p className="text-[10px] text-muted-foreground">{item.url} · {item.target === "_blank" ? "New Tab" : "Same Tab"}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {!isChild && <>
          <button onClick={() => onMove(idx, -1)} disabled={idx === 0} className="text-xs text-muted-foreground hover:text-foreground px-1 disabled:opacity-30">↑</button>
          <button onClick={() => onMove(idx, 1)} disabled={idx === total - 1} className="text-xs text-muted-foreground hover:text-foreground px-1 disabled:opacity-30">↓</button>
        </>}
        <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-3.5 h-3.5" /></button>
        <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  );
}
