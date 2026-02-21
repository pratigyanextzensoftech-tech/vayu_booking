import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, Edit, Trash2, FileText, Search, Eye, Globe, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";

type Page = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  content: any;
  created_at: string;
  updated_at: string;
};

type EditorBlock = {
  id: string;
  type: "text" | "heading" | "image" | "button" | "divider";
  content: string;
};

const makeId = () => Math.random().toString(36).slice(2, 10);

export default function Pages() {
  const { user } = useAuth();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Page | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");

  // Editor state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("draft");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [blocks, setBlocks] = useState<EditorBlock[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchPages = async () => {
    setLoading(true);
    const { data } = await supabase.from("pages").select("*").order("created_at", { ascending: false });
    if (data) setPages(data);
    setLoading(false);
  };

  useEffect(() => { fetchPages(); }, []);

  const openEditor = (page?: Page) => {
    if (page) {
      setEditing(page);
      setIsNew(false);
      setTitle(page.title);
      setSlug(page.slug);
      setStatus(page.status);
      setMetaTitle(page.meta_title ?? "");
      setMetaDesc(page.meta_description ?? "");
      setBlocks(Array.isArray(page.content) ? page.content : []);
    } else {
      setEditing({} as Page);
      setIsNew(true);
      setTitle("");
      setSlug("");
      setStatus("draft");
      setMetaTitle("");
      setMetaDesc("");
      setBlocks([{ id: makeId(), type: "heading", content: "" }]);
    }
  };

  const closeEditor = () => { setEditing(null); setIsNew(false); };

  const handleSave = async () => {
    if (!title.trim()) return;
    const finalSlug = slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      status,
      meta_title: metaTitle || null,
      meta_description: metaDesc || null,
      content: blocks,
      author_id: user?.id,
    };

    if (isNew) {
      await supabase.from("pages").insert(payload);
    } else if (editing?.id) {
      await supabase.from("pages").update(payload).eq("id", editing.id);
    }

    setSaving(false);
    closeEditor();
    fetchPages();
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete Page?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "hsl(0 84% 60%)",
      confirmButtonText: "Delete",
    });
    if (result.isConfirmed) {
      await supabase.from("pages").delete().eq("id", id);
      fetchPages();
    }
  };

  const addBlock = (type: EditorBlock["type"]) => {
    setBlocks(prev => [...prev, { id: makeId(), type, content: "" }]);
  };

  const updateBlock = (id: string, content: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, content } : b));
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= blocks.length) return;
    const arr = [...blocks];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    setBlocks(arr);
  };

  const filtered = pages.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  if (editing) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">{isNew ? "New Page" : "Edit Page"}</h1>
          <div className="flex items-center gap-3">
            <button onClick={closeEditor} className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              {saving ? "Saving…" : status === "published" ? "Publish" : "Save Draft"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main editor */}
          <div className="lg:col-span-2 space-y-4">
            <input type="text" placeholder="Page Title" value={title} onChange={e => { setTitle(e.target.value); if (isNew) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} className="form-input text-lg font-semibold" />

            {/* Content blocks */}
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Content Blocks</p>
              {blocks.map((block, idx) => (
                <div key={block.id} className="border border-border rounded-xl p-3 bg-background group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{block.type}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => moveBlock(idx, -1)} className="text-xs text-muted-foreground hover:text-foreground px-1">↑</button>
                      <button onClick={() => moveBlock(idx, 1)} className="text-xs text-muted-foreground hover:text-foreground px-1">↓</button>
                      <button onClick={() => removeBlock(block.id)} className="text-xs text-destructive hover:text-destructive/80 px-1">✕</button>
                    </div>
                  </div>
                  {block.type === "divider" ? (
                    <hr className="border-border" />
                  ) : block.type === "image" ? (
                    <input type="text" placeholder="Image URL" value={block.content} onChange={e => updateBlock(block.id, e.target.value)} className="form-input text-sm" />
                  ) : block.type === "button" ? (
                    <input type="text" placeholder="Button text | URL" value={block.content} onChange={e => updateBlock(block.id, e.target.value)} className="form-input text-sm" />
                  ) : (
                    <textarea placeholder={block.type === "heading" ? "Heading text…" : "Paragraph text…"} value={block.content} onChange={e => updateBlock(block.id, e.target.value)} rows={block.type === "heading" ? 1 : 3} className="form-input text-sm resize-none" />
                  )}
                </div>
              ))}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                {(["heading", "text", "image", "button", "divider"] as const).map(type => (
                  <button key={type} onClick={() => addBlock(type)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-muted hover:bg-primary/10 hover:text-primary transition-colors capitalize">
                    + {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Settings</p>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Slug</label>
                <input type="text" value={slug} onChange={e => setSlug(e.target.value)} className="form-input text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO</p>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Meta Title</label>
                <input type="text" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} className="form-input text-sm" maxLength={60} />
                <p className="text-[10px] text-muted-foreground mt-1">{metaTitle.length}/60</p>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Meta Description</label>
                <textarea value={metaDesc} onChange={e => setMetaDesc(e.target.value)} className="form-input text-sm resize-none" rows={3} maxLength={160} />
                <p className="text-[10px] text-muted-foreground mt-1">{metaDesc.length}/160</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Pages</h1>
          <p className="text-sm text-muted-foreground mt-1">{pages.length} pages</p>
        </div>
        <button onClick={() => openEditor()} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> New Page
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search pages…" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No pages yet</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Slug</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(page => (
                  <tr key={page.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{page.title}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">/{page.slug}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${page.status === "published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                        {page.status === "published" ? <Globe className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        {page.status.charAt(0).toUpperCase() + page.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {page.status === "published" && (
                          <a href={`/page/${page.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors" title="View on site">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button onClick={() => openEditor(page)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(page.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
