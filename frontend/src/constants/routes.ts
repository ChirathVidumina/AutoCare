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
  VIDEO_ASSISTANCE_SESSION: "/video-assistance/:sessionId",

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
  NEW_STAFF: "/staff/new",
  STAFF_ROLES: "/staff/roles",
  STAFF_PROFILE: (id: string) => `/staff/${id}`,

  MECHANICS: "/mechanics",
  NEW_MECHANIC: "/mechanics/new",
  MECHANIC_PROFILE: (id: string) => `/mechanics/${id}`,
  EDIT_MECHANIC: (id: string) => `/mechanics/${id}/edit`,
  REPORTS: "/reports",
  NOTIFICATIONS: "/notifications",
  SETTINGS: "/settings",
} as const;
