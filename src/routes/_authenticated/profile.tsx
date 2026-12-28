import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Mail,
  LayoutGrid,
  Shield,
  Calendar,
  LogOut,
  Save,
  ArrowRight,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — SR Nexus" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");

  const profileQ = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, display_name, created_at")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const statsQ = useQuery({
    queryKey: ["workspace-stats"],
    enabled: !!user?.id,
    queryFn: async () => {
      const [emailsRes, cardsRes, linksRes] = await Promise.all([
        supabase.from("emails").select("id", { count: "exact", head: true }),
        supabase.from("cards").select("id", { count: "exact", head: true }),
        supabase.from("links").select("id", { count: "exact", head: true }),
      ]);
      return {
        emails: emailsRes.count ?? 0,
        cards: cardsRes.count ?? 0,
        links: linksRes.count ?? 0,
      };
    },
  });

  useEffect(() => {
    if (profileQ.data) {
      setDisplayName(profileQ.data.display_name ?? "");
    }
  }, [profileQ.data]);

  const saveProfile = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not signed in");
      const trimmed = displayName.trim();
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: trimmed || null })
        .eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["profile", user?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleSignOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (loading) {
    return (
      <div className="apple-glass-theme w-full px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <div className="w-full py-12 text-sm text-secondary-text">Loading profile…</div>
      </div>
    );
  }

  const email = profileQ.data?.email ?? user?.email ?? "";
  const shownName = profileQ.data?.display_name || email.split("@")[0] || "Member";
  const initials = (shownName || email).substring(0, 2).toUpperCase() || "SR";
  const joinedDate = profileQ.data?.created_at ?? user?.created_at;
  const formattedJoined = joinedDate
    ? new Date(joinedDate).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div className="apple-glass-theme w-full px-4 py-5 sm:px-6 sm:py-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
      <div className="w-full space-y-6">
        {/* Profile Header Card */}
        <section
          className="overflow-hidden rounded-2xl border border-border bg-white"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="h-24 w-full" style={{ background: "var(--gradient-brand)" }} />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-end gap-4">
                <Avatar className="h-20 w-20 border-4 border-white shadow-md">
                  <AvatarFallback className="bg-brand-navy text-xl font-extrabold text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="pb-1">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-navy">
                    {shownName}
                  </h1>
                  <p className="text-sm text-secondary-text">{email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={
                    isAdmin
                      ? "inline-flex items-center gap-1.5 rounded-full border border-brand-orange/30 bg-brand-orange/10 px-3 py-1 text-xs font-bold text-brand-orange"
                      : "inline-flex items-center gap-1.5 rounded-full border border-brand-blue/25 bg-brand-blue/10 px-3 py-1 text-xs font-bold text-brand-blue"
                  }
                >
                  <Shield className="h-3.5 w-3.5" />
                  {isAdmin ? "Administrator" : "Member"}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-secondary-text">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-brand-blue" />
                Joined <span className="sr-num font-medium text-brand-navy">{formattedJoined}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-brand-blue" />
                <span className="font-mono text-brand-navy">{email}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Workspace Overview */}
        <section className="cmd-strip">
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{statsQ.data?.emails ?? "—"}</div>
            <div className="cmd-stat-label">Accounts</div>
          </div>
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{statsQ.data?.cards ?? "—"}</div>
            <div className="cmd-stat-label">Project Cards</div>
          </div>
          <div className="cmd-stat bg-white">
            <div className="cmd-stat-value">{statsQ.data?.links ?? "—"}</div>
            <div className="cmd-stat-label">Saved Links</div>
          </div>
        </section>

        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr]">
          {/* Edit Account Info */}
          <section
            className="rounded-2xl border border-border bg-white p-6"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <h2 className="font-display text-lg font-bold text-brand-navy">Account details</h2>
            <p className="mt-1 text-sm text-secondary-text">
              Update how your name appears across SR Nexus.
            </p>
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                saveProfile.mutate();
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="pf-name" className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                  Display name
                </Label>
                <Input
                  id="pf-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border-border bg-surface text-brand-navy focus-visible:ring-brand-blue"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pf-email" className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                  Email address
                </Label>
                <Input
                  id="pf-email"
                  value={email}
                  disabled
                  className="rounded-xl border-border bg-surface/60 text-secondary-text"
                />
              </div>
              <Button
                type="submit"
                disabled={saveProfile.isPending}
                className="w-full rounded-xl bg-brand-blue text-white hover:bg-primary-hover"
              >
                <Save className="mr-2 h-4 w-4" />
                {saveProfile.isPending ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </section>

          {/* Quick Navigation */}
          <section
            className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div>
              <h2 className="font-display text-lg font-bold text-brand-navy">Quick access</h2>
              <p className="mt-1 text-sm text-secondary-text">
                Jump straight to any section of your workspace.
              </p>
              <div className="mt-5 space-y-2.5">
                <Link
                  to="/dashboard"
                  className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-blue/40 hover:bg-surface-hover"
                >
                  <span className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-brand-blue" />
                    Dashboard
                  </span>
                  <ArrowRight className="h-4 w-4 text-secondary-text" />
                </Link>
                <Link
                  to="/links"
                  className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-blue/40 hover:bg-surface-hover"
                >
                  <span className="flex items-center gap-2.5">
                    <LayoutGrid className="h-4 w-4 text-brand-blue" />
                    Links Directory
                  </span>
                  <ArrowRight className="h-4 w-4 text-secondary-text" />
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-orange/40 hover:bg-surface-hover"
                  >
                    <span className="flex items-center gap-2.5">
                      <Shield className="h-4 w-4 text-brand-orange" />
                      Admin Panel
                    </span>
                    <ArrowRight className="h-4 w-4 text-secondary-text" />
                  </Link>
                )}
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              className="mt-6 w-full rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
