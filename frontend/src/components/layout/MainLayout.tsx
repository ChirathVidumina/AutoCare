import { Suspense, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Video,
  ClipboardList,
  Users,
  Layers3,
  PackageOpen,
  Boxes,
  Receipt,
  UserRound,
  Wrench,
  ChartNoAxesCombined,
  Bell,
  Settings,
  CalendarDays,
  CircleUserRound,
  Menu,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BrandLogo from "./BrandLogo";
import PageLoader from "../ui/PageLoader";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import useNotifications from "../../hooks/useNotifications";

type SidebarItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

const menuItems: SidebarItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Video Assist", path: "/video-assistance", icon: Video },
  { label: "Job Cards", path: "/job-cards", icon: ClipboardList },
  { label: "Customers", path: "/customers", icon: Users },
  { label: "Categories", path: "/categories", icon: Layers3 },
  { label: "Services & Packages", path: "/services-packages", icon: PackageOpen },
  { label: "Inventory", path: "/inventory", icon: Boxes },
  { label: "Billing", path: "/billing", icon: Receipt },
  { label: "Staff", path: "/staff", icon: UserRound },
  { label: "Mechanics", path: "/mechanics", icon: Wrench },
  { label: "Reports", path: "/reports", icon: ChartNoAxesCombined },
];

const bottomItems: SidebarItem[] = [
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Settings", path: "/settings", icon: Settings },
];

function SidebarLink({
  item,
  unreadCount = 0,
  onNavigate,
}: {
  item: SidebarItem;
  unreadCount?: number;
  onNavigate: () => void;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          isActive ? "bg-[#4260ae] text-white shadow-sm" : "text-white/85 hover:bg-white/10 hover:text-white"
        }`
      }
    >
      <Icon size={19} aria-hidden="true" className="shrink-0 text-[#70a7ff]" />
      <span>{item.label}</span>
      {unreadCount > 0 && (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#facc15] px-1.5 text-xs font-bold text-[#111827]">
          {unreadCount}
          <span className="sr-only"> unread</span>
        </span>
      )}
    </NavLink>
  );
}

function getPageTitle(pathname: string): string | undefined {
  if (pathname === "/profile") return "My Profile";
  return [...menuItems, ...bottomItems].find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  )?.label;
}

export default function MainLayout() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = () => setSidebarOpen(false);

  const { unreadCount } = useNotifications();

  const pageTitle = getPageTitle(pathname);
  useDocumentTitle(pageTitle);

  const today = new Date().toLocaleDateString("en-US", {
    timeZone: "Asia/Colombo",
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8f9fc]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#253f8d] focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Backdrop for the mobile sidebar */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden print:hidden"
        />
      )}

      {/* SIDEBAR: fixed on large screens, slide-in drawer on small screens */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-[#253f8d] px-4 py-6 transition-transform duration-200 lg:static lg:w-60 lg:translate-x-0 print:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-7 flex items-center justify-between px-2">
          <Link to="/dashboard" onClick={closeSidebar} aria-label="Auto Care home" className="rounded-lg">
            <BrandLogo tone="light" />
          </Link>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-y-contain">
          {menuItems.map((item) => (
            <SidebarLink key={item.path} item={item} onNavigate={closeSidebar} />
          ))}
        </nav>

        <nav aria-label="Account navigation" className="mt-4 space-y-1 border-t border-white/20 pt-4">
          {bottomItems.map((item) => (
            <SidebarLink
              key={item.path}
              item={item}
              unreadCount={item.path === "/notifications" ? unreadCount : 0}
              onNavigate={closeSidebar}
            />
          ))}
        </nav>
      </aside>

      {/* INDEPENDENT SCROLLABLE PAGE CONTENT */}
      <main id="main-content" tabIndex={-1} className="h-screen min-w-0 flex-1 overflow-y-auto focus:outline-none">
        {/* Shared Admin Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-8 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-controls="app-sidebar"
              aria-expanded={sidebarOpen}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
            <p className="text-xl font-semibold text-slate-900">{pageTitle ?? "Auto Care"}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="hidden items-center gap-2 rounded-full bg-[#e7eaf3] px-4 py-2 text-sm font-medium text-[#253f8d] sm:inline-flex">
              <CalendarDays size={17} aria-hidden="true" />
              {today}
            </span>

            <Link
              to="/notifications"
              aria-label={unreadCount > 0 ? `View notifications, ${unreadCount} unread` : "View notifications"}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#253f8d]"
            >
              <Bell size={21} aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-600"
                />
              )}
            </Link>

            <Link
              to="/profile"
              aria-label="Open admin profile"
              className="flex items-center gap-3 rounded-lg border-l border-slate-200 pl-4"
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">Admin User</p>
                <p className="text-xs text-slate-500">Manager</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-[#253f8d]">
                <CircleUserRound size={25} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </header>

        {/* Active Page */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
