import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Home, User, LayoutDashboard, LayoutGrid, Shield, FolderCog, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavItem = {
  to: "/" | "/profile" | "/dashboard" | "/links" | "/admin" | "/links-admin";
  label: string;
  icon: typeof Home;
  tone?: "blue" | "orange";
};

export function AppShell({ children }: { children: ReactNode }) {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const navItems: NavItem[] = [
    { to: "/", label: "Home", icon: Home, tone: "blue" },
    { to: "/profile", label: "Profile", icon: User, tone: "blue" },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, tone: "blue" },
    { to: "/links", label: "Links", icon: LayoutGrid, tone: "blue" },
    ...(isAdmin
      ? ([
          { to: "/admin", label: "Admin", icon: Shield, tone: "orange" },
          { to: "/links-admin", label: "Links Admin", icon: FolderCog, tone: "orange" },
        ] satisfies NavItem[])
      : []),
  ];

  const initials = user?.email?.substring(0, 2).toUpperCase() || "SR";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="cmd-topbar sticky top-0 z-50 flex h-16 w-full shrink-0 items-center justify-between gap-2 px-3 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src="/SR_Nexus_navbar_logo.svg"
            alt="SR Nexus"
            className="h-10 w-auto shrink-0 object-contain"
          />
          <span className="font-display hidden truncate text-[16px] font-extrabold tracking-tight text-brand-navy md:inline-block">
            SR <span className="text-brand-blue">Nexus</span>
          </span>
        </Link>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-0.5 overflow-x-auto rounded-xl border border-border bg-surface p-1 sm:gap-1"
            style={{ scrollbarWidth: "none" }}
          >
            {navItems.map(({ to, label, icon: Icon, tone }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  title={label}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 sm:text-sm",
                    active
                      ? tone === "orange"
                        ? "bg-brand-orange text-white shadow-sm"
                        : "bg-brand-blue text-white shadow-sm"
                      : "text-secondary-text hover:bg-surface-hover hover:text-brand-navy",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden lg:inline-block">{label}</span>
                </Link>
              );
            })}
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 shrink-0 rounded-full p-0 hover:bg-surface-hover">
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarFallback className="bg-brand-navy text-xs font-semibold text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="truncate text-sm font-medium leading-none text-brand-navy">{user?.email}</p>
                  <p className="text-xs leading-none text-secondary-text">
                    {isAdmin ? "Administrator" : "User"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/profile">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/dashboard">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="relative flex-1 overflow-x-hidden">{children}</main>

      <footer className="w-full border-t border-white/10 bg-brand-navy text-white">
        <div className="flex w-full flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white p-1.5 shadow-sm">
              <img
                src="/SR_Nexus_navbar_logo.svg"
                alt="SR Nexus"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-white">SR Nexus</p>
              <p className="text-xs text-white/60">Email metadata &amp; link command workspace</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-white/70">
            <Link to="/" className="transition-colors hover:text-white">Home</Link>
            <Link to="/profile" className="transition-colors hover:text-white">Profile</Link>
            <Link to="/dashboard" className="transition-colors hover:text-white">Dashboard</Link>
            <Link to="/links" className="transition-colors hover:text-white">Links</Link>
            {isAdmin && (
              <Link to="/admin" className="transition-colors hover:text-white">Admin</Link>
            )}
            <span className="sr-num text-white/50">© {new Date().getFullYear()} SR Nexus</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
