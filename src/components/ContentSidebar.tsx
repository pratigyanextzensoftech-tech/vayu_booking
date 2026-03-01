import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Search, Flame } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

/* ─── Types ─── */
interface SidebarPost {
  id: string;
  title: string;
  slug: string;
  image?: string | null;
  date: string;
}

interface SidebarCategory {
  id: string;
  name: string;
  slug: string;
  count?: number;
}

interface ContentSidebarProps {
  type: "blog" | "offer";
  categories: SidebarCategory[];
  recentItems: SidebarPost[];
  basePath: string; // e.g. "/blog" or "/offer"
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  loading?: boolean;
  highlightBox?: { title: string; count: number };
}

export default function ContentSidebar({
  type,
  categories,
  recentItems,
  basePath,
  searchQuery = "",
  onSearchChange,
  loading = false,
  highlightBox,
}: ContentSidebarProps) {
  const label = type === "blog" ? "Posts" : "Offers";

  if (loading) {
    return (
      <aside className="space-y-6">
        <Card className="rounded-2xl"><CardContent className="p-5 space-y-3"><Skeleton className="h-5 w-32" /><Skeleton className="h-10 w-full" />{[1,2,3].map(i=><Skeleton key={i} className="h-16 w-full" />)}</CardContent></Card>
      </aside>
    );
  }

  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      {/* Search */}
      {onSearchChange && (
        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={`Search ${label.toLowerCase()}…`}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted/40 pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Highlight Box (Offers) */}
      {highlightBox && (
        <Card className="rounded-2xl border-0 bg-brand-gradient text-white shadow-md overflow-hidden">
          <CardContent className="p-5 text-center">
            <Flame className="w-8 h-8 mx-auto mb-2 opacity-90" />
            <p className="text-2xl font-extrabold">{highlightBox.count}</p>
            <p className="text-sm font-medium opacity-80">{highlightBox.title}</p>
          </CardContent>
        </Card>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-display text-base font-bold text-foreground mb-3">Categories</h3>
            <ul className="space-y-1">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/${type === "blog" ? "blog" : "offer"}/category/${cat.slug}`}
                    className="flex items-center justify-between py-2 px-3 rounded-lg text-sm text-foreground hover:bg-primary/5 hover:text-primary transition-colors group"
                  >
                    <span className="group-hover:translate-x-0.5 transition-transform">{cat.name}</span>
                    {cat.count !== undefined && (
                      <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                        {cat.count}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recent Items */}
      {recentItems.length > 0 && (
        <Card className="rounded-2xl border-border/60 shadow-sm">
          <CardContent className="p-5">
            <h3 className="font-display text-base font-bold text-foreground mb-4">Recent {label}</h3>
            <div className="space-y-4">
              {recentItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/${type === "blog" ? "blog" : "offer"}/${item.slug}`}
                  className="flex gap-3 group"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-[72px] h-[56px] rounded-xl object-cover flex-shrink-0 ring-1 ring-border/40 group-hover:ring-primary/40 transition-all"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-[72px] h-[56px] rounded-xl bg-muted flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(item.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
