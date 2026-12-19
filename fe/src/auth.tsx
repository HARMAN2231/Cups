import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, type User } from "./api";
import { rememberNext, safeNext } from "./lib/app-mode";

type AuthState = {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.me();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, refresh, setUser }), [user, loading, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const next = safeNext(new URLSearchParams(location.search).get("next"));

  // Remember "?next=" (from the App tab's Get my pass) so it survives Gmail sign-in too.
  useEffect(() => {
    if (next && !user) rememberNext(next);
  }, [next, user]);

  if (loading) return null;
  if (user?.role === "cafe") return <Navigate to="/cafe" replace />;
  if (user?.role === "customer") {
    return <Navigate to={next ?? `/home${location.hash || ""}`} replace />;
  }
  return children;
}

export function RequireCustomer({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== "customer") return <Navigate to="/cafe" replace />;
  return children;
}

export function RequireCafe({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login/cafe" replace />;
  if (user.role !== "cafe" || !user.cafeId) return <Navigate to="/home" replace />;
  return children;
}
