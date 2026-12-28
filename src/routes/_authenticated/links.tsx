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
  head: () => ({ meta: [{ title: "Links — SR Nexus" }] }),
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
      <div className="apple-glass-theme w-full">
        <div className="w-full px-4 py-8 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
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
    <div className="apple-glass-theme w-full">
      <div className="relative z-10 w-full px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        {/* Command bar */}
        <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h1 className="font-display truncate text-2xl font-extrabold text-brand-navy sm:text-3xl">
              Link Command
            </h1>
            <p className="mt-1 truncate text-sm text-secondary-text">
              Every workspace link, one keystroke away.
            </p>
          </div>
          <Link
            to="/links-admin"
            className="shrink-0 rounded-xl border border-border bg-white px-4 py-2 text-sm font-semibold text-brand-navy shadow-sm transition-colors hover:border-brand-blue/40 hover:bg-surface-hover hover:text-brand-blue"
          >
            Manage
          </Link>
        </header>

        <RandomQuote />

        {/* Stats strip */}
        <div className="cmd-strip mb-6">
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{links.length}</div>
            <div className="cmd-stat-label">Total links</div>
          </div>
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{categories.length}</div>
            <div className="cmd-stat-label">Categories</div>
          </div>
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{filteredLinks.length}</div>
            <div className="cmd-stat-label">In view</div>
          </div>
        </div>

        {/* Search + filters */}
        <div className="mb-6 rounded-2xl border border-border bg-white p-3 shadow-sm">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-text" size={18} />
            <input
              type="text"
              placeholder="Search links by name or URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface py-3 pl-11 pr-4 text-sm text-brand-navy placeholder:text-secondary-text transition-all focus:border-brand-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
            />
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <button
              type="button"
              onClick={() => setActiveCategoryId("all")}
              className={cn(
                "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all",
                activeCategoryId === "all"
                  ? "border-transparent bg-brand-blue text-white shadow-sm"
                  : "border-border bg-surface text-secondary-text hover:bg-surface-hover hover:text-brand-navy",
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all",
                  activeCategoryId === cat.id
                    ? "border-transparent bg-brand-blue text-white shadow-sm"
                    : "border-border bg-surface text-secondary-text hover:bg-surface-hover hover:text-brand-navy",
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
              <section key={category.id} className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-brand-blue/20 bg-brand-blue/10 text-brand-blue">
                      {category.customIcon ? (
                        <img src={category.customIcon} alt="" className="h-4 w-4 rounded object-contain" />
                      ) : (
                        <DynamicIcon name={category.icon || "folder"} className="h-4 w-4" />
                      )}
                    </div>
                    <h2 className="font-display truncate text-base font-bold tracking-tight text-brand-navy sm:text-lg">
                      {category.name}
                    </h2>
                  </div>
                  <span className="sr-num shrink-0 rounded-md border border-brand-orange/25 bg-brand-orange/10 px-2 py-0.5 text-[11px] font-bold text-brand-orange">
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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white py-20 text-center">
            <Link2Off className="mb-4 h-12 w-12 text-secondary-text/50" />
            <h3 className="font-display mb-2 text-lg font-bold text-brand-navy">No links found</h3>
            <p className="text-sm text-secondary-text">
              Try another search, or add links in the{" "}
              <Link to="/links-admin" className="font-semibold text-brand-blue underline underline-offset-4">
                admin panel
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

