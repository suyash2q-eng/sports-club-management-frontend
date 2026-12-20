import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AuthUser } from "@/types";
import { dataService } from "@/services";
import { clearSession, readSession, writeSession } from "@/mocks/db";
import type { LoginInput, SignupInput } from "@/services/types";
import { env } from "@/config/env";

interface AuthContextValue {
  user: AuthUser | null;
  isReady: boolean;
  isAuthenticated: boolean;
  isStaff: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  signup: (input: SignupInput) => Promise<AuthUser>;
  googleLogin: (idToken: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    env.seedEnabled ? readSession()?.user ?? null : null,
  );
  const [isReady, setIsReady] = useState(env.seedEnabled);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!env.seedEnabled) {
      let active = true;
      const onExpired = () => {
        queryClient.clear();
        setUser(null);
      };
      window.addEventListener("matchday:auth-expired", onExpired);
      void dataService.restoreSession().then((restoredUser) => {
        if (!active) return;
        setUser(restoredUser);
        setIsReady(true);
      });
      return () => {
        active = false;
        window.removeEventListener("matchday:auth-expired", onExpired);
      };
    }
    const check = () => {
      if (!readSession()) {
        setUser((current) => {
          if (current) queryClient.clear();
          return null;
        });
      }
    };
    const timer = window.setInterval(check, 60_000);
    const onStorage = (event: StorageEvent) => {
      if (event.key === "matchday-session") check();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, [queryClient]);

  const login = useCallback(
    async (input: LoginInput) => {
      const nextUser = await dataService.login(input);
      if (env.seedEnabled) writeSession(nextUser);
      queryClient.clear();
      setUser(nextUser);
      return nextUser;
    },
    [queryClient],
  );

  const signup = useCallback(
    async (input: SignupInput) => {
      const nextUser = await dataService.signup(input);
      if (env.seedEnabled) writeSession(nextUser);
      queryClient.clear();
      setUser(nextUser);
      return nextUser;
    },
    [queryClient],
  );

  const googleLogin = useCallback(
    async (idToken: string) => {
      const nextUser = await dataService.googleLogin(idToken);
      queryClient.clear();
      setUser(nextUser);
      return nextUser;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await dataService.logout();
    } finally {
      if (env.seedEnabled) clearSession();
      queryClient.clear();
      setUser(null);
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      isAuthenticated: Boolean(user),
      isStaff: Boolean(user?.isStaff || user?.isSuperuser),
      login,
      signup,
      googleLogin,
      logout,
    }),
    [googleLogin, isReady, login, logout, signup, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
