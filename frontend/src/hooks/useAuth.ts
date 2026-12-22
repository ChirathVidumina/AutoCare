/**
 * Custom hook to access AutoCare authentication context.
 */

import { useContext } from "react";
import { AuthContext, type AuthContextType } from "../context/authContextInstance";

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default useAuth;
