import { createContext } from "react";
import type { Role } from "../types/authentication";

export interface AuthContextType {
  userRole: Role;
  login: (role: Role) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
