import { useEffect, useState } from "react";
import { BellOff, Mail } from "lucide-react";
import NotificationItem from "../../components/notifications/NotificationItem";
import NotificationModal from "../../components/notifications/NotificationModal";
import EmptyState from "../../components/ui/EmptyState";
import SearchInput from "../../components/ui/SearchInput";
import useNotifications from "../../hooks/useNotifications";
import type { NotificationCategory } from "../../types/notification";
import { toISODateString } from "../../utils/date";

type NotificationTab = "All" | "Unread" | NotificationCategory;
type PeriodFilter = "any" | "today" | "week";

const TABS: NotificationTab[] = ["All", "Unread", "Stock", "Booking", "Payment"];

const MINUTE_MS = 60 * 1000;
const WEEK_MS = 7 * 24 * 60 * MINUTE_MS;

function isInPeriod(createdAt: string, period: PeriodFilter, now: number): boolean {
  if (period === "any") return true;
  const created = new Date(createdAt);
  if (period === "today") return toISODateString(created) === toISODateString(new Date(now));
  return now - created.getTime() <= WEEK_MS;
}

/** Notifications (A12.01 to A12.05). */
export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [tab, setTab] = useState<NotificationTab>("All");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<PeriodFilter>("any");
  const [showUnread, setShowUnread] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // Keeps "10 minutes ago" correct while the page stays open
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), MINUTE_MS);
    return () => window.clearInterval(timer);
  }, []);

  // From the full list, so it stays open when marking it read hides it from the Unread tab
  const openNotification = notifications.find((n) => n.id === openId);

  const keyword = query.trim().toLowerCase();
  const unreadOnly = tab === "Unread" || showUnread;
  const visible = notifications.filter(
    (n) =>
      (tab === "All" || tab === "Unread" || n.category === tab) &&
      (!unreadOnly || !n.read) &&
      isInPeriod(n.createdAt, period, now) &&
      `${n.title} ${n.message}`.toLowerCase().includes(keyword)
  );

  return (
    <div className="relative min-h-full bg-[#f5f7fb] p-4 sm:p-8">
      <h1 className="sr-only">Notifications</h1>
      <p role="status" className="sr-only">
        {unreadCount} unread {unreadCount === 1 ? "notification" : "notifications"}
      </p>

      {/* Tabs and actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:px-4">
        <div role="group" aria-label="Notification type" className="flex max-w-full gap-1 overflow-x-auto sm:gap-3">
          {TABS.map((name) => {
            const active = tab === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(name)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1e3a8a] ${
                  active ? "bg-blue-100 text-[#1e3a8a]" : "text-[#566174] hover:bg-slate-100 hover:text-[#111827]"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-[#1e3a8a] hover:bg-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            Mark All as Read
          </button>
          <select
            aria-label="Filter by time"
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
            className="rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-100"
          >
            <option value="any">Filter: Any time</option>
            <option value="today">Filter: Today</option>
            <option value="week">Filter: Last 7 days</option>
          </select>
        </div>
      </div>

      {/* Search */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search notifications..."
          className="min-w-56"
        />
        {tab !== "Unread" && (
          <button
            type="button"
            aria-pressed={showUnread}
            onClick={() => setShowUnread((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              showUnread
                ? "border-[#1e3a8a] bg-[#1e3a8a] text-white hover:bg-[#172e6e]"
                : "border-slate-300 bg-white text-[#111827] hover:bg-slate-50"
            }`}
          >
            <Mail size={16} aria-hidden="true" />
            Show Unread
          </button>
        )}
      </div>

      {/* List */}
      {visible.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {visible.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              now={now}
              onMarkRead={markRead}
              onOpen={setOpenId}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No notifications found"
          description={
            unreadOnly && unreadCount === 0
              ? "You're all caught up."
              : "Try another tab, search or filter."
          }
          icon={<BellOff size={24} aria-hidden="true" />}
          className="mt-6 rounded-xl border border-slate-200 bg-white"
        />
      )}

      {openNotification && (
        <NotificationModal
          notification={openNotification}
          now={now}
          onMarkRead={markRead}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
