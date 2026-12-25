import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import api, { clearToken, errorMessage, getToken, SESSION_ENDED, setToken } from "../api/client";
import type { User } from "../types";
import { AuthContext, type Session } from "./auth";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const [error, setError] = useState("");

  useEffect(() => {
    const end = () => setUser(null);
    window.addEventListener(SESSION_ENDED, end);
    if (getToken()) {
      api
        .get<User>("/me")
        .then((res) => setUser(res.data))
        .catch((e) => {
          if (getToken()) setError(errorMessage(e));
        })
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener(SESSION_ENDED, end);
  }, []);

  const start = useCallback((session: Session) => {
    setToken(session.access_token);
    setError("");
    setUser(session.user);
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, start, setUser, signOut }),
    [user, loading, error, start, signOut],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
