import { createContext } from "react";
import type { Role, UserProfile } from "../types/authentication";

export interface AuthContextType {
  /** The signed-in user, or null. */
  user: UserProfile | null;
  /** Kept so existing pages (CustomerFormModal, ProfilePage) keep working. */
  userRole: Role;
  /** True until the first GET /api/auth/me answers, so guards don't redirect too early. */
  checking: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<UserProfile>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);
