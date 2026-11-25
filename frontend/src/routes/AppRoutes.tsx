import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";

// Domain 1: Authentication & Live Assistance
import AdminLoginPage from "../pages/login/AdminLoginPage";
import RegisterPage from "../pages/register/RegisterPage";
import ForgotPasswordPage from "../pages/forgot-password/ForgotPasswordPage";
import ProfilePage from "../pages/profile/ProfilePage";
import VideoAssistancePage from "../pages/video-assistance/VideoAssistancePage";

// Domain 2: Operations, Dashboard, Job Cards and Customers
import DashboardPage from "../pages/dashboard/DashboardPage";
import JobCardsPage from "../pages/job-cards/JobCardsPage";
import JobCardDetailsPage from "../pages/job-cards/JobCardDetailsPage";
import CustomersPage from "../pages/customers/CustomersPage";
import CustomerProfilePage from "../pages/customers/CustomerProfilePage";

// Domain 3: Service Catalogue
import CategoryList from "../pages/categories/CategoryList";
import ServicesPackages from "../pages/services/ServicesPackages";

// Domain 4: Booking and Billing
import InvoiceListPage from "../pages/billing/InvoiceListPage";
import CreateInvoicePage from "../pages/billing/CreateInvoicePage";
import InvoiceViewPage from "../pages/billing/InvoiceViewPage";

// Domain 5: Inventory and Staff
import InventoryPage from "../pages/inventory/InventoryPage";
import StaffPage from "../pages/staff/StaffPage";

// Placeholder for unfinished pages
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-slate-900">
        {title}
      </h1>
    </div>
  );
}

const pages = [
  { path: "mechanics", title: "Mechanic Management" },
  { path: "reports", title: "Reports" },
  { path: "notifications", title: "Notifications" },
  { path: "settings", title: "Settings" },
];

export default function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC AUTHENTICATION PAGES */}
      <Route path="login" element={<AdminLoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route
        path="forgot-password"
        element={<ForgotPasswordPage />}
      />

      {/* ADMIN / STAFF LAYOUT */}
      <Route element={<MainLayout />}>
        {/* DEFAULT REDIRECT */}
        <Route
          index
          element={<Navigate to="/dashboard" replace />}
        />
        {/* ADMIN LOGIN ALIAS */}
        <Route
          path="/admin"
          element={<AdminLoginPage />}
        />

        {/* DOMAIN 1 - PROFILE & VIDEO ASSIST */}
        <Route
          path="profile"
          element={<ProfilePage />}
        />
        <Route
          path="video-assistance"
          element={<VideoAssistancePage />}
        />

        {/* DOMAIN 2 - OPERATIONS */}
        <Route
          path="dashboard"
          element={<DashboardPage />}
        />
        <Route
          path="job-cards"
          element={<JobCardsPage />}
        />
        <Route
          path="job-cards/:id"
          element={<JobCardDetailsPage />}
        />
        <Route
          path="customers"
          element={<CustomersPage />}
        />
        <Route
          path="customers/:id"
          element={<CustomerProfilePage />}
        />

        {/* DOMAIN 3 - SERVICE CATALOGUE */}
        <Route
          path="categories"
          element={<CategoryList />}
        />
        <Route
          path="services-packages"
          element={<ServicesPackages />}
        />

        {/* DOMAIN 4 - BILLING */}
        <Route
          path="billing"
          element={<InvoiceListPage />}
        />
        <Route path="billing/new" element={<CreateInvoicePage />} />
        <Route path="billing/:invoiceId" element={<InvoiceViewPage />} />

        {/* DOMAIN 5 - INVENTORY & STAFF */}
        <Route
          path="inventory"
          element={<InventoryPage />}
        />
        <Route
          path="staff"
          element={<StaffPage />}
        />

        {/* OTHER ADMIN PAGES */}
        {pages.map((page) => (
          <Route
            key={page.path}
            path={page.path}
            element={<PlaceholderPage title={page.title} />}
          />
        ))}

        {/* UNKNOWN ROUTES FALLBACK */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Route>
    </Routes>
  );
}
