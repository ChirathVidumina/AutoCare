/**
 * Centralized API Client for AutoCare.
 * Lightweight Fetch wrapper supporting environment-configured base URLs,
 * request/response interceptors, and typed endpoints.
 */

import { requestInterceptor } from "../interceptors/requestInterceptor";
import { responseInterceptor } from "../interceptors/responseInterceptor";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export const apiClient = {
  /**
   * Generic request method applying interceptors.
   */
  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { params, ...customInit } = options;

    let fullUrl = endpoint.startsWith("http")
      ? endpoint
      : `${BASE_URL.replace(/\/+$/, "")}/${endpoint.replace(/^\/+/, "")}`;

    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        fullUrl += `${fullUrl.includes("?") ? "&" : "?"}${queryString}`;
      }
    }

    const intercepted = requestInterceptor(fullUrl, customInit);

    try {
      const response = await fetch(intercepted.url, intercepted.init);
      return await responseInterceptor<T>(response);
    } catch (err: unknown) {
      if (err && typeof err === "object" && "status" in err) {
        throw err;
      }
      // Network or offline failure
      throw {
        status: 0,
        message: err instanceof Error ? err.message : "Network error or server unreachable",
      };
    }
  },

  get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  },

  post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  },
};
