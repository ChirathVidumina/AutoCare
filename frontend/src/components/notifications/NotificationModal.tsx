import Modal from "../ui/Modal";
import type { AppNotification } from "../../types/notification";
import { formatRelativeTime } from "../../utils/date";

export interface NotificationModalProps {
  notification: AppNotification;
  /** Current time in milliseconds, for "10 minutes ago". */
  now: number;
  onMarkRead: (id: string) => void;
  onClose: () => void;
}

/** Shows one notification with its full message. */
export default function NotificationModal({ notification, now, onMarkRead, onClose }: NotificationModalProps) {
  const { id, category, title, message, createdAt, read } = notification;

  return (
    <Modal
      title={title}
      subtitle={
        <>
          {category} · <time dateTime={createdAt}>{formatRelativeTime(createdAt, now)}</time>
        </>
      }
      size="sm"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          {!read && (
            <button
              type="button"
              onClick={() => onMarkRead(id)}
              className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#172e6e]"
            >
              Mark as Read
            </button>
          )}
        </>
      }
    >
      <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-[#111827]">{message}</p>
    </Modal>
  );
}
