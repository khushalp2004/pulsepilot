"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";
import { useRouter } from "next/navigation";

interface AuthUser {
  id: string;
  email: string;
  avatar_url?: string;
  provider?: string;
}

interface AuthContextProps {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGithub: () => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  loginWithDirectUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isSupabaseAvailable && supabase) {
      // 1. Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            avatar_url: session.user.user_metadata?.avatar_url,
            provider: session.user.app_metadata?.provider || "email",
          });
        } else {
          // Check for direct OAuth session stored in localStorage
          const stored = localStorage.getItem("pp_auth_user");
          if (stored) {
            try {
              setUser(JSON.parse(stored));
            } catch {
              setUser(null);
            }
          }
        }
        setLoading(false);
      });

      // 2. Subscribe to auth state updates
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            avatar_url: session.user.user_metadata?.avatar_url,
            provider: session.user.app_metadata?.provider || "email",
          });
        } else {
          // If Supabase signed out, check if there's still a direct OAuth session, or set to null
          const stored = localStorage.getItem("pp_auth_user");
          if (stored) {
            try {
              setUser(JSON.parse(stored));
            } catch {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Fallback local memory driver authentication
      const stored = localStorage.getItem("pp_auth_user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    }
  }, []);

  // Email Sign In
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseAvailable && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } else {
      // Mock validation
      if (password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters long." };
      }
      const mockUser: AuthUser = {
        id: "mock-user-123",
        email,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        provider: "email"
      };
      localStorage.setItem("pp_auth_user", JSON.stringify(mockUser));
      setUser(mockUser);
      return { success: true };
    }
  };

  // Email Sign Up
  const signUp = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseAvailable && supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } else {
      // Mock sign up
      if (password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters long." };
      }
      const mockUser: AuthUser = {
        id: "mock-user-123",
        email,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        provider: "email"
      };
      localStorage.setItem("pp_auth_user", JSON.stringify(mockUser));
      setUser(mockUser);
      return { success: true };
    }
  };

  // Direct GitHub Social Auth Redirect
  const signInWithGithub = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      window.location.href = "/api/auth/authorize?provider=github";
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to trigger direct GitHub OAuth redirect" };
    }
  };

  // Direct Google Social Auth Redirect
  const signInWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      window.location.href = "/api/auth/authorize?provider=google";
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to trigger direct Google OAuth redirect" };
    }
  };

  // Direct programmatic helper for callback exchange verification
  const loginWithDirectUser = (directUser: AuthUser) => {
    localStorage.setItem("pp_auth_user", JSON.stringify(directUser));
    setUser(directUser);
  };

  // Sign Out
  const signOut = async () => {
    if (isSupabaseAvailable && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error("Supabase sign out error:", e);
      }
    }
    localStorage.removeItem("pp_auth_user");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGithub, signInWithGoogle, signOut, loginWithDirectUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

