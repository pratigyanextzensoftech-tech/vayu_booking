import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/hooks/useRole";
import { Plus, Edit, Trash2, GripVertical, ChevronDown, ChevronUp, Menu as MenuIcon, Link as LinkIcon, FileText, Tag, Globe, X } from "lucide-react";
import { ICON_MAP, ICON_NAMES, getIcon } from "@/lib/icons";
import Swal from "sweetalert2";
import { toast } from "sonner";

type MenuRow = { id: string; name: string; location: string | null; created_at: string };
type MenuItemRow = {
  id: string; menu_id: string; parent_id: string | null;
  label: string; url: string; target: string; sort_order: number;
  icon: string | null; source_type: string; source_id: string | null;
};
type PageOption = { id: string; title: string; slug: string; status: string };
type CategoryOption = { id: string; name: string; slug: string };

export default function Menus() {
  const { role } = useRole();
  const canDelete = role === "admin";
  const canEdit = role === "admin" || role === "editor";

  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  // Source data
  const [pages, setPages] = useState<PageOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  // Menu form
  const [menuName, setMenuName] = useState("");
  const [menuLocation, setMenuLocation] = useState("");
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);

  // Item form
  const [addSource, setAddSource] = useState<"page" | "category" | "custom">("page");
  const [itemLabel, setItemLabel] = useState("");
  const [itemUrl, setItemUrl] = useState("/");
  const [itemTarget, setItemTarget] = useState("_self");
  const [itemParent, setItemParent] = useState("");
  const [itemIcon, setItemIcon] = useState("");
  const [itemSourceId, setItemSourceId] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  const fetchMenus = async () => {
    setLoading(true);
    const { data } = await supabase.from("menus").select("*").order("name");
    if (data) { setMenus(data); if (!selectedMenu && data.length > 0) setSelectedMenu(data[0].id); }
    setLoading(false);
  };

  const fetchItems = async (menuId: string) => {
    const { data } = await supabase.from("menu_items").select("*").eq("menu_id", menuId).order("sort_order");
    if (data) setItems(data as MenuItemRow[]);
  };

  const fetchSources = async () => {
    const [pRes, cRes] = await Promise.all([
      supabase.from("pages").select("id, title, slug, status").order("title"),
      supabase.from("blog_categories").select("id, name, slug").order("name"),
    ]);
    if (pRes.data) setPages(pRes.data);
    if (cRes.data) setCategories(cRes.data);
  };

  useEffect(() => { fetchMenus(); fetchSources(); }, []);
  useEffect(() => { if (selectedMenu) fetchItems(selectedMenu); }, [selectedMenu]);

  // When selecting a page/category source, auto-fill label & url
  const handleSourceSelect = (id: string) => {
    setItemSourceId(id);
    if (addSource === "page") {
      const p = pages.find(pg => pg.id === id);
      if (p) { setItemLabel(p.title); setItemUrl(`/page/${p.slug}`); }
    } else if (addSource === "category") {
      const c = categories.find(ct => ct.id === id);
      if (c) { setItemLabel(c.name); setItemUrl(`/blog/category/${c.slug}`); }
    }
  };

  const handleSaveMenu = async () => {
    if (!menuName.trim() || !canEdit) return;
    setSaving(true);
    if (editingMenuId) {
      await supabase.from("menus").update({ name: menuName.trim(), location: menuLocation || null }).eq("id", editingMenuId);
    } else {
      await supabase.from("menus").insert({ name: menuName.trim(), location: menuLocation || null });
    }
    setMenuName(""); setMenuLocation(""); setEditingMenuId(null); setSaving(false);
    fetchMenus();
    toast.success(editingMenuId ? "Menu updated" : "Menu created");
  };

  const handleDeleteMenu = async (id: string) => {
    if (!canDelete) return;
    const r = await Swal.fire({ title: "Delete Menu?", text: "All menu items will be deleted.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) {
      await supabase.from("menu_items").delete().eq("menu_id", id);
      await supabase.from("menus").delete().eq("id", id);
      if (selectedMenu === id) setSelectedMenu(null);
      fetchMenus();
      toast.success("Menu deleted");
    }
  };

  const handleSaveItem = async () => {
    if (!itemLabel.trim() || !selectedMenu || !canEdit) return;
    setSaving(true);
    const payload: any = {
      menu_id: selectedMenu, label: itemLabel.trim(), url: itemUrl,
      target: itemTarget, parent_id: itemParent || null,
      icon: itemIcon || null,
      source_type: addSource,
      source_id: (addSource !== "custom" && itemSourceId) ? itemSourceId : null,
      sort_order: editingItemId ? items.find(i => i.id === editingItemId)?.sort_order ?? items.length : items.length,
    };

    if (editingItemId) {
      await supabase.from("menu_items").update(payload).eq("id", editingItemId);
    } else {
      await supabase.from("menu_items").insert(payload);
    }
    resetItemForm(); setSaving(false); fetchItems(selectedMenu);
    toast.success(editingItemId ? "Item updated" : "Item added");
  };

  const handleDeleteItem = async (id: string) => {
    if (!canDelete) return;
    const r = await Swal.fire({ title: "Delete Menu Item?", text: "This item will be removed from the menu.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed && selectedMenu) {
      // Also remove children
      await supabase.from("menu_items").delete().eq("parent_id", id);
      await supabase.from("menu_items").delete().eq("id", id);
      fetchItems(selectedMenu);
      toast.success("Item deleted");
    }
  };

  const editItem = (item: MenuItemRow) => {
    setEditingItemId(item.id); setItemLabel(item.label); setItemUrl(item.url);
    setItemTarget(item.target); setItemParent(item.parent_id ?? "");
    setItemIcon(item.icon ?? "");
    setAddSource((item.source_type as any) || "custom");
    setItemSourceId(item.source_id ?? "");
  };

  const resetItemForm = () => {
    setEditingItemId(null); setItemLabel(""); setItemUrl("/"); setItemTarget("_self");
    setItemParent(""); setItemIcon(""); setAddSource("page"); setItemSourceId("");
    setShowIconPicker(false);
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= topItems.length || !selectedMenu) return;
    const arr = [...topItems];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    // Update local state immediately
    const reordered = arr.flatMap((item, i) => {
      const children = items.filter(c => c.parent_id === item.id);
      return [{ ...item, sort_order: i * 10 }, ...children];
    });
    setItems(reordered);
    await Promise.all(arr.map((item, i) => supabase.from("menu_items").update({ sort_order: i * 10 }).eq("id", item.id)));
  };

  const topItems = items.filter(i => !i.parent_id).sort((a, b) => a.sort_order - b.sort_order);
  const childrenOf = (parentId: string) => items.filter(i => i.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order);
  const sel = menus.find(m => m.id === selectedMenu);

  // Read-only for authors
  if (role === "author") {
    return (
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-6">Menus</h1>
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          <MenuIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">View Only</p>
          <p className="text-sm mt-1">You can view menus but cannot edit them.</p>
        </div>
        {menus.length > 0 && (
          <div className="mt-6 space-y-4">
            {menus.map(m => {
              const mItems = items.filter(i => i.menu_id === m.id);
              return (
                <div key={m.id} className="bg-card border border-border rounded-2xl p-4">
                  <p className="text-sm font-semibold text-foreground">{m.name} {m.location && <span className="text-[10px] text-muted-foreground uppercase ml-2">({m.location})</span>}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Menus</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Menu list + create */}
        <div className="space-y-4">
          {/* Create/Edit Menu */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{editingMenuId ? "Edit Menu" : "New Menu"}</p>
            <input type="text" placeholder="Menu Name" value={menuName} onChange={e => setMenuName(e.target.value)} className="form-input text-sm" />
            <select value={menuLocation} onChange={e => setMenuLocation(e.target.value)} className="form-input text-sm">
              <option value="">No location</option>
              <option value="header">Header</option>
              <option value="footer">Footer - Quick Links</option>
              <option value="footer_support">Footer - Support</option>
              <option value="footer_important">Footer - Important Links</option>
            </select>
            <div className="flex gap-2">
              <button onClick={handleSaveMenu} disabled={saving} className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                {editingMenuId ? "Update" : "Create"}
              </button>
              {editingMenuId && <button onClick={() => { setEditingMenuId(null); setMenuName(""); setMenuLocation(""); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>}
            </div>
          </div>

          {/* Menu list */}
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
                    {canDelete && <button onClick={e => { e.stopPropagation(); handleDeleteMenu(m.id); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>}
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
              {/* Add Item Card */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  {editingItemId ? "Edit Item" : "Add Menu Item"}
                </p>

                {/* Source tabs */}
                {!editingItemId && (
                  <div className="flex gap-1 mb-4 bg-muted rounded-xl p-1">
                    {[
                      { key: "page" as const, label: "Pages", icon: FileText },
                      { key: "category" as const, label: "Categories", icon: Tag },
                      { key: "custom" as const, label: "Custom Link", icon: LinkIcon },
                    ].map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => { setAddSource(key); setItemLabel(""); setItemUrl("/"); setItemSourceId(""); }}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                          addSource === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />{label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Source selector */}
                {addSource === "page" && !editingItemId && (
                  <div className="mb-3">
                    <label className="text-xs font-medium text-foreground mb-1 block">Select Page</label>
                    <select value={itemSourceId} onChange={e => handleSourceSelect(e.target.value)} className="form-input text-sm">
                      <option value="">Choose a page…</option>
                      {pages.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.title} {p.status === "draft" ? "(Draft)" : ""} — /{p.slug}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {addSource === "category" && !editingItemId && (
                  <div className="mb-3">
                    <label className="text-xs font-medium text-foreground mb-1 block">Select Category</label>
                    <select value={itemSourceId} onChange={e => handleSourceSelect(e.target.value)} className="form-input text-sm">
                      <option value="">Choose a category…</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name} — /{c.slug}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1 block">Label</label>
                    <input type="text" placeholder="Menu label" value={itemLabel} onChange={e => setItemLabel(e.target.value)} className="form-input text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1 block">URL</label>
                    <input type="text" placeholder="/page/slug or https://..." value={itemUrl} onChange={e => setItemUrl(e.target.value)} className="form-input text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1 block">Icon</label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowIconPicker(!showIconPicker)}
                        className="form-input text-sm w-full text-left flex items-center gap-2"
                      >
                        {itemIcon && getIcon(itemIcon) ? (() => { const I = getIcon(itemIcon)!; return <I className="w-4 h-4" />; })() : <Globe className="w-4 h-4 text-muted-foreground" />}
                        <span className={itemIcon ? "text-foreground" : "text-muted-foreground"}>{itemIcon || "Select icon…"}</span>
                      </button>
                      {showIconPicker && (
                        <div className="absolute z-50 top-full left-0 mt-1 w-full max-h-48 overflow-y-auto bg-card border border-border rounded-xl shadow-lg p-2">
                          <button onClick={() => { setItemIcon(""); setShowIconPicker(false); }} className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-muted transition-colors mb-1">
                            No icon
                          </button>
                          <div className="grid grid-cols-6 gap-1">
                            {ICON_NAMES.map(name => {
                              const I = ICON_MAP[name];
                              return (
                                <button
                                  key={name}
                                  onClick={() => { setItemIcon(name); setShowIconPicker(false); }}
                                  className={`p-2 rounded-lg transition-colors flex items-center justify-center ${itemIcon === name ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                                  title={name}
                                >
                                  <I className="w-4 h-4" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1 block">Open in</label>
                    <select value={itemTarget} onChange={e => setItemTarget(e.target.value)} className="form-input text-sm">
                      <option value="_self">Same Tab</option>
                      <option value="_blank">New Tab</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-foreground mb-1 block">Parent Item</label>
                    <select value={itemParent} onChange={e => setItemParent(e.target.value)} className="form-input text-sm">
                      <option value="">No Parent (Top Level)</option>
                      {items.filter(i => !i.parent_id && i.id !== editingItemId).map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={handleSaveItem} disabled={saving || !itemLabel.trim()} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {editingItemId ? "Update Item" : "Add to Menu"}
                  </button>
                  {editingItemId && <button onClick={resetItemForm} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors">Cancel</button>}
                </div>
              </div>

              {/* Items list */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Menu Items — {sel?.name}</p>
                  {sel?.location && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold uppercase">{sel.location}</span>}
                </div>
                {topItems.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">No items yet. Add pages, categories, or custom links above.</p> :
                  <div className="space-y-2">
                    {topItems.map((item, idx) => (
                      <div key={item.id}>
                        <MenuItemRow item={item} idx={idx} total={topItems.length} onEdit={editItem} onDelete={handleDeleteItem} onMove={moveItem} canDelete={canDelete} canEdit={canEdit} />
                        {childrenOf(item.id).map((child, ci) => (
                          <div key={child.id} className="ml-8 mt-1">
                            <MenuItemRow item={child} idx={ci} total={childrenOf(item.id).length} onEdit={editItem} onDelete={handleDeleteItem} onMove={() => {}} canDelete={canDelete} canEdit={canEdit} isChild />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                }
              </div>

              {/* Available Pages Quick-Add */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">All Pages (Quick Add)</p>
                {pages.length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No pages created yet</p> : (
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {pages.map(p => {
                      const alreadyAdded = items.some(i => i.source_id === p.id && i.source_type === "page");
                      return (
                        <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-sm text-foreground">{p.title}</span>
                            <span className="text-[10px] text-muted-foreground">/{p.slug}</span>
                            {p.status === "draft" && <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Draft</span>}
                          </div>
                          {alreadyAdded ? (
                            <span className="text-[10px] text-muted-foreground">Added</span>
                          ) : (
                            <button
                              onClick={async () => {
                                if (!selectedMenu) return;
                                await supabase.from("menu_items").insert({
                                  menu_id: selectedMenu, label: p.title, url: `/page/${p.slug}`,
                                  target: "_self", sort_order: items.length, source_type: "page", source_id: p.id
                                });
                                fetchItems(selectedMenu);
                                toast.success(`"${p.title}" added to menu`);
                              }}
                              className="text-xs text-primary hover:text-primary/80 font-semibold"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MenuItemRow({ item, idx, total, onEdit, onDelete, onMove, canDelete, canEdit, isChild }: {
  item: MenuItemRow; idx: number; total: number;
  onEdit: (i: MenuItemRow) => void; onDelete: (id: string) => void;
  onMove: (idx: number, dir: -1 | 1) => void; canDelete: boolean; canEdit: boolean; isChild?: boolean;
}) {
  const IconComp = getIcon(item.icon ?? "");
  const sourceLabel = item.source_type === "page" ? "Page" : item.source_type === "category" ? "Category" : "Custom";
  
  return (
    <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl border border-border bg-background ${isChild ? "border-dashed" : ""}`}>
      <div className="flex items-center gap-3">
        <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
        {IconComp && <IconComp className="w-4 h-4 text-primary" />}
        <div>
          <p className="text-sm font-semibold text-foreground">{item.label}</p>
          <p className="text-[10px] text-muted-foreground">
            {item.url} · {item.target === "_blank" ? "New Tab" : "Same Tab"}
            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{sourceLabel}</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {!isChild && <>
          <button onClick={() => onMove(idx, -1)} disabled={idx === 0} className="text-xs text-muted-foreground hover:text-foreground px-1 disabled:opacity-30"><ChevronUp className="w-3.5 h-3.5" /></button>
          <button onClick={() => onMove(idx, 1)} disabled={idx === total - 1} className="text-xs text-muted-foreground hover:text-foreground px-1 disabled:opacity-30"><ChevronDown className="w-3.5 h-3.5" /></button>
        </>}
        {canEdit && <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-3.5 h-3.5" /></button>}
        {canDelete && <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>}
      </div>
    </div>
  );
}
