import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { AppState } from "react-native";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function getProfile(userId) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      throw new Error("Unable to load user profile.");
    }

    if (data.status !== "Active") {
      throw new Error("Your account is inactive. Contact admin.");
    }

    if (data.role !== "student" && data.role !== "admin") {
      throw new Error("Invalid account role.");
    }

    return data;
  }

  useEffect(() => {
    async function restoreSession() {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (data.session) {
          const profile = await getProfile(
            data.session.user.id
          );

          setUser(profile);
        }
      } catch {
        setUser(null);
        await supabase.auth.signOut();
      } finally {
        setLoading(false);
      }
    }

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    const userId = user.id;

    let cancelled = false;
    let checking = false;
    let revoking = false;

    async function revokeAccess() {
      if (cancelled || revoking) return;

      revoking = true;

      setUser(null);

      try {
        const { error } = await supabase.auth.signOut({
          scope: "local",
        });

        if (error) {
          console.warn("Session cleanup failed:", error.message);
        }
      } catch (error) {
        console.warn("Session cleanup failed:", error.message);
      }
    }

    async function refreshProfile() {
      if (cancelled || checking || revoking) return;

      checking = true;

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .maybeSingle();

        if (cancelled || revoking) return;

        if (error) {
          console.warn("Profile verification failed:", error.message);
          return;
        }

        if (
          !data ||
          data.status !== "Active" ||
          (data.role !== "student" && data.role !== "admin")
        ) {
          await revokeAccess();
          return;
        }

        setUser((currentUser) =>
          currentUser?.id === userId ? data : currentUser
        );
      } catch (error) {
        console.warn("Profile refresh failed:", error.message);
      } finally {
        checking = false;
      }
    }

    const channel = supabase
      .channel(`profile-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${userId}`,
        },
        () => {
          refreshProfile();
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          refreshProfile();
        }
      });

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          refreshProfile();
        }
      }
    );

    const interval = setInterval(refreshProfile, 30000);

    return () => {
      cancelled = true;

      clearInterval(interval);

      appStateSubscription.remove();

      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  async function login(email, password) {
    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (error) {
        throw error;
      }

      const profile = await getProfile(data.user.id);

      setUser(profile);

      return {
        success: true,
        role: profile.role,
      };
    } catch (error) {
      setUser(null);

      await supabase.auth.signOut();

      return {
        success: false,
        message: error.message,
      };
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}