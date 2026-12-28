import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useRef, useEffect } from "react";
import { Search, ExternalLink, Mail as MailIcon, Link as LinkIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import gsap from "gsap";

import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SR Nexus" }] }),
  component: Dashboard,
});

type EmailRow = { id: string; subject: string; recipient: string | null; url: string | null; created_at: string; tags?: string[]; cards?: { title: string }[] };
type CardRow = { id: string; email_id: string; title: string; subtitle: string | null; icon: string | null; links: { label: string; url: string }[]; sort_order: number; date?: string };

function ProjectCard({ card }: { card: CardRow }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Smooth Apple-style tilt (less aggressive than before)
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;
    
    gsap.to(cardRef.current, { rotateX, rotateY, duration: 0.4, ease: "power2.out" });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
  };

  return (
    <div 
      ref={cardRef}
      className="apple-project-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="mb-4 flex w-full items-start justify-between">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-border bg-surface text-xl text-brand-navy">
          {card.icon ? <span>{card.icon}</span> : <LinkIcon size={20} className="text-brand-blue" />}
        </div>
        <a
          href="https://technoml.in/products"
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-brand-orange/25 bg-brand-orange/10 px-2.5 py-1 text-xs font-semibold text-brand-orange transition-colors hover:bg-brand-orange hover:text-white"
        >
          Live Link
        </a>
      </div>
      <h3 className="font-display mb-1.5 text-lg font-bold text-brand-navy">{card.title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-secondary-text">{card.subtitle}</p>

      {card.links?.length > 0 && (
        <div className="mt-auto flex w-full flex-col gap-2">
          {card.links.map((l, i) => (
            <a
              key={i}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-brand-blue/20 bg-brand-blue/5 px-3 py-2 text-xs font-semibold text-brand-blue transition-colors hover:border-brand-blue hover:bg-brand-blue hover:text-white"
            >
              <span className="truncate">{l.label || l.url}</span>
              <ExternalLink size={13} className="shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  const { isAdmin } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const detailsRef = useRef<HTMLDivElement>(null);

  const emailsQ = useQuery({
    queryKey: ["emails"],
    queryFn: async (): Promise<EmailRow[]> => {
      const { data, error } = await supabase.from("emails").select("*, cards(title)").order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as EmailRow[];
    },
  });

  const filtered = useMemo(() => {
    const list = emailsQ.data ?? [];

    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter((e) =>
      e.subject.toLowerCase().includes(q) ||
      (e.recipient ?? "").toLowerCase().includes(q) ||
      (e.cards ?? []).some((c) => c.title.toLowerCase().includes(q))
    );
  }, [emailsQ.data, query]);

  const activeId = selectedId ?? filtered[0]?.id ?? null;

  const cardsQ = useQuery({
    queryKey: ["cards", activeId],
    enabled: !!activeId,
    queryFn: async (): Promise<CardRow[]> => {
      const { data, error } = await supabase.from("cards").select("*").eq("email_id", activeId!).order("sort_order");
      if (error) throw error;
      return (data as unknown as CardRow[]);
    },
  });



  const selected = filtered.find((e) => e.id === activeId) ?? filtered[0];

  const displayedCards = useMemo(() => {
    const list = cardsQ.data ?? [];
    if (!query.trim()) return list;
    
    const q = query.toLowerCase();
    
    const emailMatches = selected?.subject.toLowerCase().includes(q) || (selected?.recipient ?? "").toLowerCase().includes(q);
    
    const matchingCards = list.filter(c => 
       c.title.toLowerCase().includes(q) || 
       (c.subtitle ?? "").toLowerCase().includes(q)
    );
    
    if (matchingCards.length > 0) return matchingCards;
    
    return emailMatches ? list : [];
  }, [cardsQ.data, query, selected]);

  // Initial enter animation for cards
  useEffect(() => {
    if (detailsRef.current && !cardsQ.isLoading && (cardsQ.data?.length ?? 0) > 0) {
      gsap.fromTo(detailsRef.current.querySelectorAll('.apple-project-card'), 
        { y: 30, opacity: 0, scale: 0.95 }, 
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.05, ease: "power3.out" }
      );
    }
  }, [cardsQ.data, cardsQ.isLoading, selectedId]);

  return (
    <div className="apple-glass-theme">
      <div className="apple-app-container">
        
        {/* Navy Sidebar */}
        <aside className="apple-sidebar">
          <div className="border-b border-white/10 px-5 py-5">
            <h2 className="font-display text-lg font-bold tracking-tight text-white">Accounts</h2>
            <p className="mt-0.5 text-xs text-white/60">All accounts</p>
          </div>
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-white/45" size={16} />
              <input
                type="text"
                placeholder="Search accounts or cards..."
                className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-white/45 outline-none transition-all focus:border-brand-blue focus:bg-white/15 focus:ring-2 focus:ring-brand-blue/35"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <ul className="flex-1 list-none overflow-y-auto px-3 pb-4">
            {emailsQ.isLoading ? (
              <li className="py-6 text-center text-sm text-white/50">Loading…</li>
            ) : filtered.length === 0 ? (
              <li className="py-6 text-center text-sm text-white/50">No matches</li>
            ) : (
              filtered.map((e) => {
                const active = activeId === e.id;
                return (
                  <li
                    key={e.id}
                    onClick={() => setSelectedId(e.id)}
                    className={`my-1 cursor-pointer rounded-xl border px-3.5 py-2.5 transition-all ${
                      active
                        ? "border-brand-blue/60 bg-brand-blue text-white shadow-sm"
                        : "border-transparent text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`sr-num flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                          active
                            ? "bg-brand-orange text-white"
                            : "bg-white/15 text-white/90"
                        }`}
                      >
                        {e.cards?.length || 0}
                      </div>
                      <span className={`truncate text-sm ${active ? "font-semibold" : "font-normal"}`}>
                        {e.subject || e.recipient || "Unnamed Account"}
                      </span>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        {/* Main Content Area */}
        <main className="apple-main-content">
          <div ref={detailsRef} className="apple-details-card">
            {!selected ? (
              <div className="flex min-h-[400px] items-center justify-center text-center">
                <h1 className="font-display text-lg font-medium text-secondary-text">
                  Select an email account from the sidebar to view projects.
                </h1>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                  <div className="min-w-0">
                    <div className="mb-2 inline-block rounded-lg border border-brand-orange/25 bg-brand-orange/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-orange">
                      {selected.subject}
                    </div>
                    <h2 className="font-display truncate text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
                      Projects
                    </h2>
                    {selected.recipient && (
                      <p className="mt-1 truncate text-sm text-secondary-text">{selected.recipient}</p>
                    )}
                    {selected.url && (
                      <a
                        href={selected.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block truncate text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-primary-hover"
                      >
                        {selected.url}
                      </a>
                    )}
                  </div>
                </div>

                <div className="cmd-strip my-6">
                  <div className="cmd-stat">
                    <div className="cmd-stat-value">{displayedCards.length}</div>
                    <div className="cmd-stat-label">Projects</div>
                  </div>
                  <div className="cmd-stat">
                    <div className="cmd-stat-value">{displayedCards.reduce((n, c) => n + (c.links?.length ?? 0), 0)}</div>
                    <div className="cmd-stat-label">Links</div>
                  </div>
                  <div className="cmd-stat">
                    <div className="cmd-stat-value">{filtered.length}</div>
                    <div className="cmd-stat-label">Accounts</div>
                  </div>
                </div>

                {cardsQ.isLoading ? (
                  <div className="py-8 text-sm text-secondary-text">Loading cards…</div>
                ) : (
                  <div className="apple-projects-grid">
                    {displayedCards.map((card) => (
                      <ProjectCard key={card.id} card={card} />
                    ))}
                    {displayedCards.length === 0 && (
                      <div className="col-span-full rounded-xl border border-dashed border-border bg-surface py-12 text-center text-sm text-secondary-text">
                        No projects found for this account.
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
