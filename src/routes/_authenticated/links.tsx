import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import type { Link as LinkType, Category } from "@/lib/linkflow-storage";
import { getLinks, getCategories } from "@/lib/linkflow-storage";
import { LinkCard } from "@/components/linkflow/LinkCard";
import { DynamicIcon } from "@/components/linkflow/DynamicIcon";
import { RandomQuote } from "@/components/linkflow/RandomQuote";
import { cn } from "@/lib/utils";
import { Link2Off, Search } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/links")({
  component: LinksDashboard,
});

function LinksDashboard() {
  const [links, setLinks] = useState<LinkType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const [fetchedLinks, fetchedCategories] = await Promise.all([
        getLinks(),
        getCategories()
      ]);
      setLinks(fetchedLinks);
      setCategories(fetchedCategories);
      setIsMounted(true);
    }
    fetchData();
  }, []);

  const filteredLinks = useMemo(() => {
    let filtered = links;
    if (activeCategoryId !== "all") {
      filtered = filtered.filter(l => l.categoryId === activeCategoryId);
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(l => 
        (l.title || "").toLowerCase().includes(q) || 
        (l.url || "").toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [links, activeCategoryId, searchQuery]);

  const categoriesToRender = useMemo(() => {
    let cats = categories;
    if (activeCategoryId !== "all") {
      cats = cats.filter(c => c.id === activeCategoryId);
    }
    if (searchQuery.trim() !== "") {
      // Only keep categories that have matching links
      const activeCatIds = new Set(filteredLinks.map(l => l.categoryId));
      cats = cats.filter(c => activeCatIds.has(c.id));
    }
    return cats;
  }, [categories, activeCategoryId, searchQuery, filteredLinks]);

  if (!isMounted) {
    return (
      <div className="apple-glass-theme">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8">
          <div className="cmd-strip">
            {[0, 1, 2].map((i) => (
              <div key={i} className="cmd-stat h-[74px] animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="apple-glass-theme">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
        {/* Command bar */}
        <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h1 className="font-display truncate text-2xl font-extrabold text-white sm:text-3xl">Link Command</h1>
            <p className="mt-1 truncate text-sm text-white/50">Every workspace link, one keystroke away.</p>
          </div>
          <Link
            to="/links-admin"
            className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            Manage
          </Link>
        </header>

        <RandomQuote />

        {/* Stats strip */}
        <div className="cmd-strip mb-6">
          <div className="cmd-stat">
            <div className="cmd-stat-value">{links.length}</div>
            <div className="cmd-stat-label">Total links</div>
          </div>
          <div className="cmd-stat">
            <div className="cmd-stat-value">{categories.length}</div>
            <div className="cmd-stat-label">Categories</div>
          </div>
          <div className="cmd-stat">
            <div className="cmd-stat-value">{filteredLinks.length}</div>
            <div className="cmd-stat-label">In view</div>
          </div>
        </div>

        {/* Search + filters */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search links by name or URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/25 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 transition-all focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
            />
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <button
              onClick={() => setActiveCategoryId("all")}
              className={cn(
                "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all",
                activeCategoryId === "all"
                  ? "border-transparent bg-[var(--accent)] text-white"
                  : "border-white/10 bg-white/5 text-white/60 hover:text-white",
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all",
                  activeCategoryId === cat.id
                    ? "border-transparent bg-[var(--accent)] text-white"
                    : "border-white/10 bg-white/5 text-white/60 hover:text-white",
                )}
              >
                {cat.customIcon ? (
                  <img src={cat.customIcon} alt="" className="h-3.5 w-3.5 shrink-0 rounded object-contain" />
                ) : (
                  <DynamicIcon name={cat.icon || "globe"} className="h-3.5 w-3.5 shrink-0" />
                )}
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Category panels */}
        <div className="space-y-4">
          {categoriesToRender.map((category) => {
            const categoryLinks = filteredLinks.filter((link) => link.categoryId === category.id);
            if (categoryLinks.length === 0) return null;

            return (
              <section key={category.id} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
                <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                      style={{
                        background: "rgba(139, 92, 246, 0.12)",
                        color: "var(--accent)",
                        border: "1px solid rgba(139, 92, 246, 0.25)",
                      }}
                    >
                      {category.customIcon ? (
                        <img src={category.customIcon} alt="" className="h-4 w-4 rounded object-contain" />
                      ) : (
                        <DynamicIcon name={category.icon || "folder"} className="h-4 w-4" />
                      )}
                    </div>
                    <h2 className="font-display truncate text-base font-bold tracking-tight text-white sm:text-lg">
                      {category.name}
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-white/50">
                    {categoryLinks.length}
                  </span>
                </div>

                <div className="cmd-grid">
                  {categoryLinks.map((link) => (
                    <LinkCard key={link.id} link={link} category={category} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {filteredLinks.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-20 text-center">
            <Link2Off className="mb-4 h-12 w-12 text-white/25" />
            <h3 className="font-display mb-2 text-lg font-bold text-white/80">No links found</h3>
            <p className="text-sm text-white/50">
              Try another search, or add links in the{" "}
              <Link to="/links-admin" className="text-[var(--accent)] underline underline-offset-4">
                admin panel
              </Link>
              .
            </p>
          </div>
        )}

        <div className="mt-8">
          <RandomQuote />
        </div>
      </div>
    </div>
  );
}

