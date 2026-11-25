/**
 * Authentication Context Provider for AutoCare.
 */

import { useState, type ReactNode } from "react";
import type { Role } from "../types/authentication";
import { AuthContext } from "./authContextInstance";

export { AuthContext, type AuthContextType } from "./authContextInstance";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Default mock role set to 'ADMIN' for current prototype behavior
  const [userRole, setUserRole] = useState<Role>("ADMIN");

  const login = (role: Role) => setUserRole(role);
  const logout = () => setUserRole(null);

  return (
    <AuthContext.Provider value={{ userRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
