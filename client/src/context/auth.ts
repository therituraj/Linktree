import { createContext, useContext } from "react";
import type { User } from "../types";

export interface Session {
  access_token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  /** Set when the session couldn't be checked, e.g. the server is down. */
  error: string;
  start: (session: Session) => void;
  setUser: (user: User) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}

/** For pages behind RequireAuth, where a user is always present. */
export function useUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error("useUser must be used behind RequireAuth");
  return user;
}
