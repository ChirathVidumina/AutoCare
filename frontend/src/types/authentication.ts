/**
 * Authentication and User Types for AutoCare (M1 Module)
 */

export type Role = "ADMIN" | "STAFF" | "CUSTOMER" | null;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  phone?: string;
}

export interface AuthState {
  userRole: Role;
  user?: UserProfile | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreed: boolean;
}
