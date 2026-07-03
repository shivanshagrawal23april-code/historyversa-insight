import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiFetch, getAccessToken, getRefreshToken, setTokens } from "./api";

export interface AuthUser {
  id: string;
  email: string;
  role: "ADMIN" | "RESEARCHER" | "EDUCATOR" | "USER";
  fullName: string;
  avatarUrl: string | null;
}

interface MeResponse {
  id: string;
  email: string;
  role: AuthUser["role"];
  profile: { fullName: string; avatarUrl: string | null } | null;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  hasRole: (role: AuthUser["role"]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadMe = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const me = await apiFetch<MeResponse>("/api/me");
      setUser({
        id: me.id,
        email: me.email,
        role: me.role,
        fullName: me.profile?.fullName ?? "",
        avatarUrl: me.profile?.avatarUrl ?? null,
      });
    } catch {
      setUser(null);
      setTokens(null, null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMe();
  }, [loadMe]);

  const signIn = useCallback(async (email: string, password: string) => {
    const r = await apiFetch<AuthResponse>("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      auth: false,
    });
    setTokens(r.accessToken, r.refreshToken);
    setUser(r.user);
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const r = await apiFetch<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, fullName }),
      auth: false,
    });
    setTokens(r.accessToken, r.refreshToken);
    setUser(r.user);
  }, []);

  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      await apiFetch("/api/auth/signout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
        auth: false,
      });
    } catch {
      /* ignore */
    }
    setTokens(null, null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      signIn,
      signUp,
      signOut,
      refresh: loadMe,
      hasRole: (role) => user?.role === role,
    }),
    [user, isLoading, signIn, signUp, signOut, loadMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
