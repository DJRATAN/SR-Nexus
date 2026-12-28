import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  User,
  Layers,
  LayoutGrid,
  Shield,
  FolderCog,
  FileSpreadsheet,
  ExternalLink,
  Search,
  Lock,
  Terminal,
  BookmarkCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { AppShell } from "@/components/app-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Home — SR Nexus" }] }),
  component: HomePage,
});

function WorkspacePreview() {
  const sampleAccounts = [
    { name: "Main Studio", count: 3, active: true },
    { name: "Client Support", count: 2, active: false },
    { name: "Billing Desk", count: 1, active: false },
  ];

  const sampleCards = [
    {
      title: "Landing Site",
      note: "Live domain, repo, and DNS notes.",
      links: ["Open site", "Admin"],
    },
    {
      title: "Mail Portal",
      note: "Primary inbox and forwarding list.",
      links: ["Inbox"],
    },
  ];

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-white"
      style={{ boxShadow: "0 24px 60px -24px rgba(7, 27, 73, 0.22)" }}
      aria-label="Preview of the SR Nexus workspace layout"
    >
      {/* Window bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-orange/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand-blue/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand-navy/25" />
        </div>
        <span className="font-mono text-[11px] text-secondary-text">sr-nexus / dashboard</span>
        <span className="w-10" />
      </div>

      {/* Mini split view */}
      <div className="grid sm:grid-cols-[155px_1fr]">
        {/* Mini navy sidebar */}
        <div className="bg-brand-navy p-3.5 text-white">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-xs font-bold tracking-tight">Accounts</span>
            <span className="sr-num rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/80">3</span>
          </div>
          <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] text-white/55">
            <Search className="h-3 w-3 shrink-0" />
            <span className="truncate">Search...</span>
          </div>
          <div className="space-y-1.5">
            {sampleAccounts.map((acc) => (
              <div
                key={acc.name}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] ${
                  acc.active ? "bg-brand-blue font-semibold text-white" : "text-white/70"
                }`}
              >
                <span
                  className={`sr-num flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                    acc.active ? "bg-brand-orange text-white" : "bg-white/15 text-white/85"
                  }`}
                >
                  {acc.count}
                </span>
                <span className="truncate">{acc.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mini white cards area */}
        <div className="bg-surface/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-md bg-brand-orange/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-orange">
                Main Studio
              </span>
              <p className="font-display mt-1 text-sm font-extrabold text-brand-navy">Projects</p>
            </div>
            <div className="sr-num rounded-lg border border-border bg-white px-2.5 py-1 text-center">
              <p className="text-xs font-bold leading-none text-brand-navy">3</p>
              <p className="text-[9px] uppercase text-secondary-text">Links</p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {sampleCards.map((card) => (
              <div key={card.title} className="rounded-xl border border-border bg-white p-3 shadow-sm">
                <p className="font-display text-xs font-bold text-brand-navy">{card.title}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-secondary-text">{card.note}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {card.links.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1 rounded-md border border-brand-blue/20 bg-brand-blue/5 px-2 py-0.5 text-[9px] font-semibold text-brand-blue"
                    >
                      {label}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveWorkspaceStrip({ enabled }: { enabled: boolean }) {
  const statsQ = useQuery({
    queryKey: ["home-workspace-stats"],
    enabled,
    queryFn: async () => {
      const [emailsRes, cardsRes, linksRes, categoriesRes] = await Promise.all([
        supabase.from("emails").select("id", { count: "exact", head: true }),
        supabase.from("cards").select("id", { count: "exact", head: true }),
        supabase.from("links").select("id", { count: "exact", head: true }),
        supabase.from("categories").select("id", { count: "exact", head: true }),
      ]);
      return {
        emails: emailsRes.count ?? 0,
        cards: cardsRes.count ?? 0,
        links: linksRes.count ?? 0,
        categories: categoriesRes.count ?? 0,
      };
    },
  });

  if (!enabled) return null;

  const items = [
    { label: "Accounts", value: statsQ.data?.emails ?? "—", to: "/dashboard" as const },
    { label: "Project Cards", value: statsQ.data?.cards ?? "—", to: "/dashboard" as const },
    { label: "Saved Links", value: statsQ.data?.links ?? "—", to: "/links" as const },
    { label: "Categories", value: statsQ.data?.categories ?? "—", to: "/links" as const },
  ];

  return (
    <section className="w-full border-y border-border bg-white">
      <div className="w-full px-4 py-8 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-brand-navy">
            In your workspace right now
          </h2>
          <Link to="/dashboard" className="text-xs font-semibold text-brand-blue hover:text-primary-hover">
            View dashboard →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-xl border border-border bg-surface p-4 transition-colors hover:border-brand-blue/40 hover:bg-surface-hover"
            >
              <div className="sr-num text-2xl font-bold text-brand-navy">{item.value}</div>
              <div className="mt-1 text-xs font-medium text-secondary-text">{item.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeContent({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
  const workflowSteps = [
    {
      step: "01",
      icon: FileSpreadsheet,
      title: "Keep every account in one list",
      body: "Add email accounts by hand or upload a spreadsheet (.xlsx, .xls, or .csv). Everything lives in one sidebar instead of scattered across browser tabs and notes.",
    },
    {
      step: "02",
      icon: Layers,
      title: "Attach cards to the right account",
      body: "Each account holds project cards with a title, short note, icon, and clickable links. Click an account on the left and its cards show up right beside it.",
    },
    {
      step: "03",
      icon: BookmarkCheck,
      title: "Find everyday links without digging",
      body: "Save bookmarks under categories in the Links directory, filter with one click, or type part of a name or URL to open what you need immediately.",
    },
  ];

  const sections = [
    {
      to: signedIn ? ("/profile" as const) : ("/auth" as const),
      icon: User,
      title: "Profile",
      body: "Check your role, update your display name, see when you joined, and view counts for everything saved in your workspace.",
      tag: "Account",
      iconClass: "bg-brand-navy/10 text-brand-navy",
    },
    {
      to: signedIn ? ("/dashboard" as const) : ("/auth" as const),
      icon: Layers,
      title: "Dashboard",
      body: "The main split-view workspace. Search across accounts, subjects, emails, and card titles, then open any attached link in one click.",
      tag: "Workspace",
      iconClass: "bg-brand-blue/10 text-brand-blue",
    },
    {
      to: signedIn ? ("/links" as const) : ("/auth" as const),
      icon: LayoutGrid,
      title: "Links",
      body: "A clean directory for recurring sites and tools. Filter by category, search by URL or title, and keep a daily quote right at the top.",
      tag: "Directory",
      iconClass: "bg-brand-orange/10 text-brand-orange",
    },
    ...(isAdmin || !signedIn
      ? [
          {
            to: signedIn ? ("/admin" as const) : ("/auth" as const),
            icon: Shield,
            title: "Admin",
            body: "Add, edit, or delete email accounts and cards, or bulk-import rows straight from an Excel or CSV file.",
            tag: "Admin only",
            iconClass: "bg-brand-orange/10 text-brand-orange",
          },
          {
            to: signedIn ? ("/links-admin" as const) : ("/auth" as const),
            icon: FolderCog,
            title: "Links Admin",
            body: "Create categories, pick built-in icons or upload your own logo image, and keep the link directory tidy.",
            tag: "Admin only",
            iconClass: "bg-brand-blue/10 text-brand-blue",
          },
        ]
      : []),
  ];

  const faqs = [
    {
      q: "Who can edit or delete accounts and links?",
      a: "Only admins. The very first account created on a fresh setup gets the admin role. Everyone else can sign in and browse accounts, cards, and links safely without changing them.",
    },
    {
      q: "Can I import my existing spreadsheet?",
      a: "Yes. Open Admin, go to the Emails tab, and click Import Excel. You can upload .xlsx, .xls, or .csv files with Title, Email, and URL columns.",
    },
    {
      q: "Are PC1 and PC2 still separate?",
      a: "No. Both lists have been merged into one unified view, so every account and card appears together in the Dashboard and Admin panel.",
    },
    {
      q: "How do external tools read data from SR Nexus?",
      a: "SR Nexus exposes an OAuth-protected endpoint at /mcp. After you approve access, connected tools can read links, categories, emails, and cards using your own account permissions.",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="w-full" style={{ background: "var(--gradient-subtle)" }}>
        <div className="grid w-full items-center gap-10 px-4 pb-14 pt-10 sm:px-6 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-10 lg:pb-20 lg:pt-16 xl:gap-16 xl:px-14 2xl:grid-cols-[1.1fr_1fr] 2xl:px-20 2xl:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-orange/25 bg-brand-orange/10 px-3.5 py-1 text-xs font-semibold text-brand-orange">
              SR Nexus Home
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-brand-navy sm:text-5xl lg:text-[3.35rem]">
              All your accounts, cards, and links in{" "}
              <span className="text-brand-blue">one clear place.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary-text sm:text-lg">
              Keep email accounts on the left, open the project cards attached to each one on the
              right, and store everyday links in a clean directory you can actually find things in.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {signedIn ? (
                <>
                  <Link to="/dashboard">
                    <Button
                      size="lg"
                      className="bg-brand-blue text-white shadow-[var(--shadow-elegant)] hover:bg-primary-hover"
                    >
                      Open Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/profile">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-border bg-white text-brand-navy hover:bg-surface-hover"
                    >
                      <User className="mr-2 h-4 w-4" />
                      My Profile
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/auth">
                    <Button
                      size="lg"
                      className="bg-brand-blue text-white shadow-[var(--shadow-elegant)] hover:bg-primary-hover"
                    >
                      Sign in to workspace
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <a href="#how-it-works">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-border bg-white text-brand-navy hover:bg-surface-hover"
                    >
                      See how it works
                    </Button>
                  </a>
                </>
              )}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-secondary-text">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-brand-blue" /> Role-based Supabase security
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5 text-brand-orange" /> Excel &amp; CSV import
              </span>
            </div>
          </div>

          <WorkspacePreview />
        </div>
      </section>

      {/* Live workspace strip when signed in */}
      <LiveWorkspaceStrip enabled={signedIn} />

      {/* How it works */}
      <section id="how-it-works" className="w-full bg-white py-14 sm:py-16 lg:py-20">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
              How it works
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Built around three simple habits
            </h2>
            <p className="mt-3 text-base text-secondary-text">
              No complicated boards, nested folders, or settings to fight with. Just the accounts
              you track and the links you open every day.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3 xl:gap-8">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-brand-blue/35 hover:bg-surface-hover/60"
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand-blue shadow-sm border border-border">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-brand-navy/40">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-bold text-brand-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary-text">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section className="w-full border-t border-border bg-surface py-14 sm:py-16 lg:py-20">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                Inside SR Nexus
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
                Every page has one clear job
              </h2>
            </div>
            <Link
              to={signedIn ? "/links" : "/auth"}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-primary-hover"
            >
              {signedIn ? "Browse link directory" : "Sign in to explore"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {sections.map((s) => (
              <Link
                key={s.title}
                to={s.to}
                className="group flex flex-col rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand-blue/45 hover:shadow-[var(--shadow-hover)]"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex items-center justify-between">
                  <div className={`grid h-11 w-11 place-items-center rounded-xl ${s.iconClass}`}>
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-secondary-text">
                    {s.tag}
                  </span>
                </div>
                <h3 className="font-display mt-4 flex items-center justify-between text-lg font-bold text-brand-navy">
                  {s.title}
                  <ArrowRight className="h-4 w-4 text-secondary-text transition-transform group-hover:translate-x-0.5 group-hover:text-brand-blue" />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary-text">{s.body}</p>
              </Link>
            ))}

            {/* Technical card: MCP */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-brand-navy/25 bg-white p-6">
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-navy/10 text-brand-navy">
                    <Terminal className="h-5 w-5" />
                  </div>
                  <span className="font-mono rounded-full bg-brand-navy px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    /mcp
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-brand-navy">
                  Connected Tools
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary-text">
                  Approve external tools over OAuth to search your saved links, categories, email
                  entries, and cards using your existing account permissions.
                </p>
              </div>
              <p className="font-mono mt-4 text-[11px] text-secondary-text">
                list_links · list_emails · get_email_cards
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Navy anchor band — grounded human section */}
      <section className="w-full bg-brand-navy py-14 text-white sm:py-16 lg:py-20">
        <div className="grid w-full gap-10 px-4 sm:px-6 md:px-8 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12 lg:px-10 xl:gap-16 xl:px-14 2xl:px-20">
          <div>
            <div className="mb-4 h-1 w-12 rounded-full" style={{ background: "var(--gradient-accent)" }} />
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Made for people tired of hunting through old tabs and sheets.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              Most workspaces start tidy and fall apart in a week. SR Nexus keeps things small and
              predictable: accounts on one side, cards on the other, and bookmarks grouped where you
              expect them.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "One combined view",
                body: "No switching between PC1 and PC2 anymore. Every account shows up in one searchable list.",
              },
              {
                title: "Safe by default",
                body: "Database policies stop signed-out visitors from reading anything and restrict edits to admins.",
              },
              {
                title: "Spreadsheet friendly",
                body: "Already keep accounts in Excel or CSV? Import them directly from the Admin panel.",
              },
              {
                title: "Email or Google login",
                body: "Sign in with email and password or Google, and update your display name anytime in Profile.",
              },
            ].map((point) => (
              <div
                key={point.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <h3 className="font-display text-base font-bold text-white">{point.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{point.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Common questions */}
      <section className="w-full bg-white py-14 sm:py-16 lg:py-20">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
              Good to know
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Common questions
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:gap-6 2xl:grid-cols-4">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <h3 className="font-display text-base font-bold text-brand-navy">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary-text">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="w-full border-t border-border bg-surface py-12 sm:py-16">
        <div className="flex w-full flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              {signedIn ? "Pick up where you left off." : "Ready to open your workspace?"}
            </h2>
            <p className="mt-1.5 text-sm text-secondary-text">
              {signedIn
                ? "Jump straight into your accounts and cards, or browse saved links."
                : "Sign in with your account or Google to view and organize everything."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {signedIn ? (
              <>
                <Link to="/links">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-border bg-white text-brand-navy hover:bg-surface-hover"
                  >
                    Browse Links
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    className="bg-brand-blue text-white shadow-[var(--shadow-elegant)] hover:bg-primary-hover"
                  >
                    Open Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/auth">
                <Button
                  size="lg"
                  className="bg-brand-orange text-white hover:bg-accent-hover"
                >
                  Sign in now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function HomePage() {
  const { user, isAdmin, loading } = useAuth();

  if (!loading && user) {
    return (
      <AppShell>
        <HomeContent signedIn isAdmin={isAdmin} />
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur">
        <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/SR_Nexus_navbar_logo.svg"
              alt="SR Nexus"
              className="h-10 w-auto shrink-0 object-contain"
            />
            <span className="font-display text-lg font-extrabold tracking-tight text-brand-navy">
              SR <span className="text-brand-blue">Nexus</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-secondary-text transition-colors hover:text-brand-navy sm:inline-block"
            >
              How it works
            </a>
            <Link to="/auth">
              <Button variant="outline" className="border-border text-brand-navy hover:bg-surface-hover">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <HomeContent signedIn={false} isAdmin={false} />
      </main>

      <footer className="w-full bg-brand-navy text-white">
        <div className="flex w-full flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 md:px-8 lg:px-10 xl:px-14 2xl:px-20">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white p-1.5 shadow-sm">
              <img
                src="/SR_Nexus_navbar_logo.svg"
                alt="SR Nexus"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight text-white">SR Nexus</p>
              <p className="text-xs text-white/65">Accounts, project cards, and saved links in one place.</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs text-white/70">
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <Link to="/auth" className="transition-colors hover:text-white">
              Sign in
            </Link>
            <span className="sr-num text-white/55">© {new Date().getFullYear()} SR Nexus</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
