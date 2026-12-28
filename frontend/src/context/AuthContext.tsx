/**
 * Authentication Context Provider for AutoCare.
 * Session login: the server keeps the user in a session; the browser holds an HttpOnly
 * JSESSIONID cookie that JavaScript can't read. This context only remembers who is signed in.
 */

import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { UserProfile } from "../types/authentication";
import { authService } from "../services/authentication/authService";
import { AUTH_UNAUTHORIZED_EVENT } from "../interceptors/responseInterceptor";
import { AuthContext } from "./authContextInstance";

export { AuthContext, type AuthContextType } from "./authContextInstance";

type AuthState = { user: UserProfile | null; checking: boolean };

type AuthAction =
  | { type: "SIGNED_IN"; user: UserProfile }
  | { type: "SIGNED_OUT" };

function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SIGNED_IN":
      return { user: action.user, checking: false };
    case "SIGNED_OUT":
      return { user: null, checking: false };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, checking: true });

  // On app start: ask the server whether the session cookie is still valid
  useEffect(() => {
    authService
      .getCurrentUser()
      .then((user) => dispatch({ type: "SIGNED_IN", user }))
      .catch(() => dispatch({ type: "SIGNED_OUT" }));
  }, []);

  // Any 401 from the API (session expired) signs the user out; RequireAuth then shows /login
  useEffect(() => {
    const onUnauthorized = () => dispatch({ type: "SIGNED_OUT" });
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe?: boolean) => {
    await authService.getCsrfToken(); // sets the XSRF-TOKEN cookie
    const { user } = await authService.login({ email, password, rememberMe });
    dispatch({ type: "SIGNED_IN", user });
    return user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      dispatch({ type: "SIGNED_OUT" });
    }
  }, []);

  const value = useMemo(
    () => ({
      user: state.user,
      userRole: state.user?.role ?? null,
      checking: state.checking,
      login,
      logout,
    }),
    [state, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
