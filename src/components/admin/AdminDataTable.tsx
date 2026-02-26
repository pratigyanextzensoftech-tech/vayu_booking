import { useState, useMemo, ReactNode } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  hidden?: string; // e.g. "md" for hidden md:table-cell
  searchable?: (row: T) => string;
};

type Props<T> = {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyIcon?: ReactNode;
  emptyText?: string;
  searchPlaceholder?: string;
  /** Extra filters rendered between search and table */
  extraFilters?: ReactNode;
  /** Custom search filter — if provided, overrides default column-based search */
  customFilter?: (row: T, query: string) => boolean;
};

const PAGE_OPTIONS = [10, 25, 50, 100];

export default function AdminDataTable<T extends { id?: string }>({
  data,
  columns,
  loading,
  emptyIcon,
  emptyText = "No data found",
  searchPlaceholder = "Search…",
  extraFilters,
  customFilter,
}: Props<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    if (customFilter) return data.filter(row => customFilter(row, q));
    return data.filter(row =>
      columns.some(col => {
        if (col.searchable) return col.searchable(row).toLowerCase().includes(q);
        return false;
      })
    );
  }, [data, search, columns, customFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePageIndex = Math.min(page, totalPages - 1);
  const paginated = filtered.slice(safePageIndex * perPage, safePageIndex * perPage + perPage);
  const startIdx = filtered.length === 0 ? 0 : safePageIndex * perPage + 1;
  const endIdx = Math.min((safePageIndex + 1) * perPage, filtered.length);

  // Reset page when search changes
  const handleSearch = (v: string) => { setSearch(v); setPage(0); };
  const handlePerPage = (v: number) => { setPerPage(v); setPage(0); };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Top bar: entries select + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Show</span>
          <select
            value={perPage}
            onChange={e => handlePerPage(Number(e.target.value))}
            className="form-input w-auto py-1.5 px-2 text-sm"
          >
            {PAGE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <span>entries</span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {extraFilters}
          <div className="relative flex-1 sm:flex-none sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={search}
              onChange={e => handleSearch(e.target.value)}
              className="form-input pl-10 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          {emptyIcon}
          <p className="font-medium mt-3">{emptyText}</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {columns.map(col => (
                    <th
                      key={col.key}
                      className={`text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide ${
                        col.key === "actions" ? "text-right" : ""
                      } ${col.hidden ? `hidden ${col.hidden}:table-cell` : ""}`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((row, i) => (
                  <tr key={(row as any).id ?? i} className="hover:bg-muted/30 transition-colors">
                    {columns.map(col => (
                      <td
                        key={col.key}
                        className={`px-5 py-4 ${
                          col.key === "actions" ? "text-right" : ""
                        } ${col.hidden ? `hidden ${col.hidden}:table-cell` : ""}`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bottom bar: showing info + pagination */}
      {filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {startIdx} to {endIdx} of {filtered.length} entries
            {search && filtered.length !== data.length && ` (filtered from ${data.length} total)`}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={safePageIndex === 0}
              className="p-2 rounded-lg text-sm text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i;
              } else if (safePageIndex < 3) {
                pageNum = i;
              } else if (safePageIndex > totalPages - 4) {
                pageNum = totalPages - 5 + i;
              } else {
                pageNum = safePageIndex - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    safePageIndex === pageNum
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {pageNum + 1}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={safePageIndex >= totalPages - 1}
              className="p-2 rounded-lg text-sm text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
