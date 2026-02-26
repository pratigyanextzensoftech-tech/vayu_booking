import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit, Trash2, PenLine, Search, Globe, FileText } from "lucide-react";
import Swal from "sweetalert2";
import BlogEditor from "@/components/admin/BlogEditor";

type Blog = {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured_image: string | null;
  category_id: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keyword: string | null;
  og_image: string | null;
  module: string;
  content: any;
  created_at: string;
};

type Category = { id: string; name: string; slug: string };

export default function Blogs() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [blogRes, catRes] = await Promise.all([
      supabase.from("blogs").select("*").order("created_at", { ascending: false }),
      supabase.from("blog_categories").select("*").order("name"),
    ]);
    if (blogRes.data) setBlogs(blogRes.data as any);
    if (catRes.data) setCategories(catRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const openEditor = (blog?: Blog) => {
    if (blog) {
      setEditing(blog);
      setIsNew(false);
    } else {
      setEditing({} as Blog);
      setIsNew(true);
    }
  };

  const closeEditor = () => { setEditing(null); setIsNew(false); };

  const handleDelete = async (id: string) => {
    const r = await Swal.fire({ title: "Delete Blog?", text: "This cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "hsl(0 84% 60%)", confirmButtonText: "Delete" });
    if (r.isConfirmed) { await supabase.from("blogs").delete().eq("id", id); fetchData(); }
  };

  const filtered = blogs.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  if (editing) {
    return (
      <BlogEditor
        blog={isNew ? undefined : editing}
        isNew={isNew}
        categories={categories}
        onClose={closeEditor}
        onSaved={() => { closeEditor(); fetchData(); }}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold text-foreground">Blogs</h1><p className="text-sm text-muted-foreground mt-1">{blogs.length} posts</p></div>
        <button onClick={() => openEditor()} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"><Plus className="w-4 h-4" /> New Blog</button>
      </div>

      <div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><input type="text" placeholder="Search blogs…" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" /></div>

      {loading ? <div className="flex items-center justify-center py-24"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div> : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground"><PenLine className="w-12 h-12 mx-auto mb-3 opacity-30" /><p className="font-medium">No blogs yet</p></div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/40">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {filtered.map(blog => (
                  <tr key={blog.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground">{blog.title}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{categories.find(c => c.id === blog.category_id)?.name ?? "—"}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ${blog.status === "published" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                        {blog.status === "published" ? <Globe className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        {blog.status.charAt(0).toUpperCase() + blog.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEditor(blog)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(blog.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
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
