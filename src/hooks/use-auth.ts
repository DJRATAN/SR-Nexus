import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isAdminRole } from "@/lib/auth-roles";

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    let authChanged = false;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authChanged = true;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active || authChanged) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    }).catch((error: unknown) => {
      if (!active || authChanged) return;
      console.error("Error loading the sign-in session:", error);
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const userId = user?.id;
    setIsAdmin(false);

    if (!userId) return () => { active = false; };

    void supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Error checking the signed-in user's role:", error);
          setIsAdmin(false);
          return;
        }
        setIsAdmin(isAdminRole(data?.role));
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Error checking the signed-in user's role:", error);
        setIsAdmin(false);
      });

    return () => { active = false; };
  }, [user?.id]);

  return { user, session, loading, isAdmin };
}
