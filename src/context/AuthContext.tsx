import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

interface AuthContextType {
  user: any | null;
  loading: boolean;
  isSandbox: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isSandbox = !isSupabaseConfigured;

  // Initial session recovery & live listeners
  useEffect(() => {
    if (!isSandbox && supabase) {
      // 1. Live Supabase flow
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setUser(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          setUser(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // 2. Sandboxed Sandbox LocalStorage flow
      const cachedSession = localStorage.getItem("aura_creator_session");
      if (cachedSession) {
        try {
          setUser(JSON.parse(cachedSession));
        } catch (err) {
          localStorage.removeItem("aura_creator_session");
        }
      }
      setLoading(false);
    }
  }, [isSandbox]);

  // Auth Operations
  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);

    if (!isSandbox && supabase) {
      try {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) throw err;
        setUser(data.user);
        return true;
      } catch (err: any) {
        setError(err.message || "Failed to authenticate with Supabase");
        return false;
      } finally {
        setLoading(false);
      }
    } else {
      // Local Sandbox login process
      // We check our local registration mock pool
      try {
        await new Promise((resolve) => setTimeout(resolve, 800)); // Simulating api roundtrip latency
        
        // Let's check registering pool, otherwise allow simulated entry for standard email
        const registeredUsers = localStorage.getItem("aura_sandbox_users");
        const parsedUsers = registeredUsers ? JSON.parse(registeredUsers) : [];
        const existing = parsedUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
        if (!existing) {
           setError("Account not found. Please sign up first.");
           setLoading(false);
           return false;
            }

        if (existing) {
          if (existing.password !== password) {
            setError("Incorrect password for this sandboxed account.");
            setLoading(false);
            return false;
          }
        }

        // Generate profile user
        const mockUser = {
          id: existing ? existing.id : "sandbox-user-999",
          email: email,
          name: email.split("@")[0],
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
          user_metadata: {
            full_name: email.split("@")[0]
          }
        };

        setUser(mockUser);
        localStorage.setItem("aura_creator_session", JSON.stringify(mockUser));
        setLoading(false);
        return true;
      } catch (err: any) {
        setError("Sandbox login simulation failed");
        setLoading(false);
        return false;
      }
    }
  };

  const signup = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);

    if (!isSandbox && supabase) {
      try {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });
        if (err) throw err;
        
        // Supabase sign-ups might require email verification first. Handle session.
        if (data.session) {
          setUser(data.user);
        } else {
          setError("Confirmation request sent! Please verify your inbox to activate account.");
        }
        return true;
      } catch (err: any) {
        setError(err.message || "Could not register account");
        return false;
      } finally {
        setLoading(false);
      }
    } else {
      // Sandbox Register process: record credentials to localStorage mock pool
      try {
        await new Promise((resolve) => setTimeout(resolve, 850));
        
        const registeredUsers = localStorage.getItem("aura_sandbox_users");
        const parsedUsers = registeredUsers ? JSON.parse(registeredUsers) : [];

        if (parsedUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
          setError("This email address is already recorded in the sandbox registration list.");
          setLoading(false);
          return false;
        }

        const newUser = {
          id: "sandbox-usr-" + Math.random().toString(36).substr(2, 9),
          email,
          password
        };

        parsedUsers.push(newUser);
        localStorage.setItem("aura_sandbox_users", JSON.stringify(parsedUsers));

        // Auto-login the new sandboxed user
        const sessionUser = {
          id: newUser.id,
          email: newUser.email,
          name: email.split("@")[0],
          avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
          user_metadata: {
            full_name: email.split("@")[0]
          }
        };

        setUser(sessionUser);
        localStorage.setItem("aura_creator_session", JSON.stringify(sessionUser));
        setLoading(false);
        return true;
      } catch (err: any) {
        setError("Sandbox signup simulation failed");
        setLoading(false);
        return false;
      }
    }
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    setError(null);
    setLoading(true);

    if (!isSandbox && supabase) {
      try {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setLoading(false);
        return true;
      } catch (err: any) {
        setError(err.message || "Failed to dispatch recovery request");
        setLoading(false);
        return false;
      }
    } else {
      // Sandbox password recovery sequence
      try {
        await new Promise((resolve) => setTimeout(resolve, 700));
        // Simple success flag return
        setLoading(false);
        return true;
      } catch (err: any) {
        setError("Simulated recovery dispatch failed");
        setLoading(false);
        return false;
      }
    }
  };

  const loginWithGoogle = async (): Promise<void> => {
    setError(null);
    if (!isSandbox && supabase) {
      try {
        const { error: err } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: window.location.origin
          }
        });
        if (err) throw err;
      } catch (err: any) {
        setError(err.message || "Could not spin Google OAuth flow");
      }
    } else {
      // Simulated Google Single Sign-In
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const googleUser = {
        id: "sandbox-google-777",
        email: "google-creator@vibeplus.com",
        name: "Google Creator Link",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        user_metadata: {
          full_name: "Google Creator Link"
        }
      };
      setUser(googleUser);
      localStorage.setItem("aura_creator_session", JSON.stringify(googleUser));
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    if (!isSandbox && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err: any) {
        console.error("Supabase signout failed", err);
      }
    }
    // Clean and reset client-side sessions
    setUser(null);
    localStorage.removeItem("aura_creator_session");
    setLoading(false);
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSandbox,
        error,
        login,
        signup,
        resetPassword,
        loginWithGoogle,
        logout,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be invoked within the scope of an AuthProvider");
  }
  return context;
}
