/**
 * Authentication Service (M1 Module)
 * Connects to future Spring Boot authentication endpoints.
 */

import { apiClient } from "../apiClient";
import type { LoginCredentials, RegisterFormData, UserProfile } from "../../types/authentication";

export const authService = {
  /**
   * Makes Spring Security set the XSRF-TOKEN cookie. Call once before login.
   */
  async getCsrfToken(): Promise<void> {
    await apiClient.get<unknown>("auth/csrf");
  },

  /**
   * Log in user and establish session cookie.
   */
  async login(credentials: LoginCredentials): Promise<{ user: UserProfile }> {
    return apiClient.post<{ user: UserProfile }>("auth/login", credentials);
  },

  /**
   * Register a new user account.
   */
  async register(data: RegisterFormData): Promise<{ success: boolean; message: string }> {
    return apiClient.post<{ success: boolean; message: string }>("auth/register", data);
  },

  /**
   * Log out user and invalidate session cookie.
   */
  async logout(): Promise<void> {
    return apiClient.post<void>("auth/logout");
  },

  /**
   * Fetch current authenticated user profile.
   */
  async getCurrentUser(): Promise<UserProfile> {
    return apiClient.get<UserProfile>("auth/me");
  },

  /**
   * Request password reset OTP.
   */
  async requestPasswordReset(email: string): Promise<{ success: boolean }> {
    return apiClient.post<{ success: boolean }>("auth/forgot-password", { email });
  },

  /**
   * Verify password reset OTP and set new password.
   */
  async resetPassword(data: { email: string; otp: string; newPassword: string }): Promise<{ success: boolean }> {
    return apiClient.post<{ success: boolean }>("auth/reset-password", data);
  },
};
