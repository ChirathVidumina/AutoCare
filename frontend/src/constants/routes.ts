/**
 * Application Route Paths
 */

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  ADMIN_LOGIN: "/admin",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  SET_PASSWORD: "/set-password", // ?token=... from the invite email (M2-15)
  PROFILE: "/profile",
  VIDEO_ASSISTANCE: "/video-assistance",

  DASHBOARD: "/dashboard",
  JOB_CARDS: "/job-cards",
  JOB_CARD_DETAILS: (id: string) => `/job-cards/${id}`,
  CUSTOMERS: "/customers",
  CUSTOMER_PROFILE: (id: string) => `/customers/${id}`,

  CATEGORIES: "/categories",
  SERVICES_PACKAGES: "/services-packages",

  BILLING: "/billing",
  NEW_INVOICE: "/billing/new",
  INVOICE_DETAILS: (id: string) => `/billing/${id}`,

  INVENTORY: "/inventory",
  STOCK_MOVEMENTS: "/inventory/movements",
  RECORD_MOVEMENT: "/inventory/movements/new",
  LOW_STOCK_ALERTS: "/inventory/low-stock",
  STAFF: "/staff",

  MECHANICS: "/mechanics",
  REPORTS: "/reports",
  NOTIFICATIONS: "/notifications",
  SETTINGS: "/settings",
} as const;
