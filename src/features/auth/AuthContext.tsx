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

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isStaff: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  signup: (input: SignupInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(
    () => readSession()?.user ?? null,
  );
  const queryClient = useQueryClient();

  useEffect(() => {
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
      writeSession(nextUser);
      queryClient.clear();
      setUser(nextUser);
      return nextUser;
    },
    [queryClient],
  );

  const signup = useCallback(
    async (input: SignupInput) => {
      const nextUser = await dataService.signup(input);
      writeSession(nextUser);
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
      clearSession();
      queryClient.clear();
      setUser(null);
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isStaff: Boolean(user?.isStaff || user?.isSuperuser),
      login,
      signup,
      logout,
    }),
    [login, logout, signup, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
