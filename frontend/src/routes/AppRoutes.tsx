import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import RequireAuth from "../components/auth/RequireAuth";
import PageLoader from "../components/ui/PageLoader";
import ComingSoonPage from "../pages/coming-soon/ComingSoonPage";
import NotFoundPage from "../pages/not-found/NotFoundPage";

// Pages are loaded on demand so the first download stays small.

// Domain 1: Authentication & Live Assistance
const AdminLoginPage = lazy(() => import("../pages/login/AdminLoginPage"));
const RegisterPage = lazy(() => import("../pages/register/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/forgot-password/ForgotPasswordPage"));
const SetPasswordPage = lazy(() => import("../pages/set-password/SetPasswordPage")); // M2-15 invite link
const ProfilePage = lazy(() => import("../pages/profile/ProfilePage"));
const VideoAssistancePage = lazy(() => import("../pages/video-assistance/VideoAssistancePage"));
const LiveAssistSessionPage = lazy(() => import("../pages/video-assistance/LiveAssistSessionPage"));
const NotificationsPage = lazy(() => import("../pages/notifications/NotificationsPage"));

// Domain 2: Operations, Dashboard, Job Cards and Customers
const DashboardPage = lazy(() => import("../pages/dashboard/DashboardPage"));
const JobCardsPage = lazy(() => import("../pages/job-cards/JobCardsPage"));
const JobCardDetailsPage = lazy(() => import("../pages/job-cards/JobCardDetailsPage"));
const CustomersPage = lazy(() => import("../pages/customers/CustomersPage"));
const CustomerProfilePage = lazy(() => import("../pages/customers/CustomerProfilePage"));

// Domain 3: Service Catalogue
const CategoryList = lazy(() => import("../pages/categories/CategoryList"));
const ServicesPackages = lazy(() => import("../pages/services/ServicesPackages"));

// Domain 4: Booking and Billing
const InvoiceListPage = lazy(() => import("../pages/billing/InvoiceListPage"));
const CreateInvoicePage = lazy(() => import("../pages/billing/CreateInvoicePage"));
const InvoiceViewPage = lazy(() => import("../pages/billing/InvoiceViewPage"));

// Domain 5: Inventory, Staff and Mechanics
const InventoryPage = lazy(() => import("../pages/inventory/InventoryPage"));
const StockMovementsPage = lazy(() => import("../pages/inventory/StockMovementsPage"));
const RecordMovementPage = lazy(() => import("../pages/inventory/RecordMovementPage"));
const LowStockAlertsPage = lazy(() => import("../pages/inventory/LowStockAlertsPage"));
const StaffPage = lazy(() => import("../pages/staff/StaffPage"));
const AddStaffPage = lazy(() => import("../pages/staff/AddStaffPage"));
const RolesPermissionsPage = lazy(() => import("../pages/staff/RolesPermissionsPage"));
const StaffProfilePage = lazy(() => import("../pages/staff/StaffProfilePage"));
const MechanicsPage = lazy(() => import("../pages/mechanics/MechanicsPage"));
const MechanicFormPage = lazy(() => import("../pages/mechanics/MechanicFormPage"));
const MechanicProfilePage = lazy(() => import("../pages/mechanics/MechanicProfilePage"));

// Modules that are planned but not built yet
const upcomingPages = [
  { path: "reports", title: "Reports", description: "Revenue, service and mechanic performance reports for administrators." },
  { path: "settings", title: "Settings", description: "Configure service centre details, working hours and tax settings." },
];

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* APP ENTRY: the login page is the first page users see */}
        <Route index element={<Navigate to="/login" replace />} />

        {/* PUBLIC AUTHENTICATION PAGES */}
        <Route path="login" element={<AdminLoginPage />} />
        <Route path="admin" element={<Navigate to="/login" replace />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="set-password" element={<SetPasswordPage />} />

        {/* ADMIN / STAFF LAYOUT: sign-in required */}
        <Route element={<RequireAuth roles={["ADMIN", "STAFF"]} />}>
          <Route element={<MainLayout />}>
            {/* DOMAIN 1 - PROFILE, VIDEO ASSIST & NOTIFICATIONS */}
            <Route path="profile" element={<ProfilePage />} />
            <Route path="video-assistance" element={<VideoAssistancePage />} />
            <Route path="video-assistance/:sessionId" element={<LiveAssistSessionPage />} />
            <Route path="notifications" element={<NotificationsPage />} />

            {/* DOMAIN 2 - OPERATIONS */}
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="job-cards" element={<JobCardsPage />} />
            <Route path="job-cards/:id" element={<JobCardDetailsPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="customers/:id" element={<CustomerProfilePage />} />

            {/* DOMAIN 3 - SERVICE CATALOGUE */}
            <Route path="categories" element={<CategoryList />} />
            <Route path="services-packages" element={<ServicesPackages />} />

            {/* DOMAIN 4 - BILLING */}
            <Route path="billing" element={<InvoiceListPage />} />
            <Route path="billing/new" element={<CreateInvoicePage />} />
            <Route path="billing/:invoiceId" element={<InvoiceViewPage />} />

            {/* DOMAIN 5 - INVENTORY, MECHANICS & STAFF */}
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="inventory/movements" element={<StockMovementsPage />} />
            <Route path="inventory/movements/new" element={<RecordMovementPage />} />
            <Route path="inventory/low-stock" element={<LowStockAlertsPage />} />
            <Route path="mechanics" element={<MechanicsPage />} />
            <Route path="mechanics/new" element={<MechanicFormPage />} />
            <Route path="mechanics/:id" element={<MechanicProfilePage />} />
            <Route path="mechanics/:id/edit" element={<MechanicFormPage />} />
            {/* Admin only */}
            <Route element={<RequireAuth roles={["ADMIN"]} />}>
              <Route path="staff" element={<StaffPage />} />
              <Route path="staff/new" element={<AddStaffPage />} />
              <Route path="staff/roles" element={<RolesPermissionsPage />} />
              <Route path="staff/:id" element={<StaffProfilePage />} />
            </Route>

            {/* UPCOMING MODULES */}
            {upcomingPages.map((page) => (
              <Route
                key={page.path}
                path={page.path}
                element={<ComingSoonPage title={page.title} description={page.description} />}
              />
            ))}

            {/* UNKNOWN ROUTES */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
