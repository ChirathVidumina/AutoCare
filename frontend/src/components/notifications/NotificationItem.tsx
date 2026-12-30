import { CalendarDays, CircleDollarSign, TriangleAlert, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { AppNotification, NotificationKind } from "../../types/notification";
import { formatRelativeTime } from "../../utils/date";

const kindStyles: Record<NotificationKind, { icon: LucideIcon; tile: string; dot: string }> = {
  "out-of-stock": { icon: TriangleAlert, tile: "bg-red-600", dot: "bg-red-600" },
  "low-stock": { icon: TriangleAlert, tile: "bg-amber-500", dot: "bg-amber-500" },
  "new-booking": { icon: CalendarDays, tile: "bg-indigo-500", dot: "bg-indigo-500" },
  "service-delayed": { icon: TriangleAlert, tile: "bg-yellow-400", dot: "bg-yellow-400" },
  "service-completed": { icon: Wrench, tile: "bg-green-600", dot: "bg-green-600" },
  "service-overdue": { icon: TriangleAlert, tile: "bg-amber-700", dot: "bg-amber-700" },
  "payment-successful": { icon: CircleDollarSign, tile: "bg-green-600", dot: "bg-green-600" },
  "payment-failed": { icon: TriangleAlert, tile: "bg-red-600", dot: "bg-red-600" },
};

export interface NotificationItemProps {
  notification: AppNotification;
  /** Current time in milliseconds, for "10 minutes ago". */
  now: number;
  onMarkRead: (id: string) => void;
  onOpen: (id: string) => void;
}

export default function NotificationItem({ notification, now, onMarkRead, onOpen }: NotificationItemProps) {
  const { id, kind, title, message, createdAt, read } = notification;
  const { icon: Icon, tile, dot } = kindStyles[kind];

  return (
    <li
      className={`relative flex flex-col gap-3 rounded-xl border px-4 py-3.5 transition-colors hover:border-[#1e3a8a] sm:flex-row sm:items-center sm:gap-4 sm:px-5 ${
        read ? "border-slate-200 bg-white" : "border-blue-200 bg-blue-50 shadow-xs"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white ${tile} ${
            read ? "opacity-60" : ""
          }`}
        >
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <h2 className={`text-sm ${read ? "font-medium text-[#566174]" : "font-bold text-[#111827]"}`}>
            {/* after:inset-0 stretches the button over the whole card */}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onOpen(id)}
              className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-[#1e3a8a]"
            >
              {!read && <span className="sr-only">Unread: </span>}
              {title}
            </button>
          </h2>
          <p className={`mt-0.5 text-sm ${read ? "text-[#566174]" : "text-[#111827]"}`}>{message}</p>
        </div>
      </div>

      {/* Below the text on small screens, lined up with it */}
      <div className="flex shrink-0 items-center justify-between gap-4 pl-14 sm:pl-0">
        <span className="flex items-center gap-2 whitespace-nowrap text-xs text-[#566174] sm:w-32">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot}`} />
          <time dateTime={createdAt}>{formatRelativeTime(createdAt, now)}</time>
        </span>
        {read ? (
          <span className="w-28 text-center text-xs font-medium text-[#566174]">Read</span>
        ) : (
          <button
            type="button"
            onClick={() => onMarkRead(id)}
            aria-label={`Mark as read: ${title}`}
            className="relative w-28 rounded-full bg-[#1e3a8a] px-3 py-2 text-xs font-semibold text-white hover:bg-[#172e6e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
          >
            Mark as Read
          </button>
        )}
      </div>
    </li>
  );
}
