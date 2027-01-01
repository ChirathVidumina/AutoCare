import { Eye, Pencil, Trash2 } from "lucide-react";

export interface RowActionsProps {
  name: string;
  onView: () => void;
  onEdit: () => void;
  onArchive: () => void;
  /** Why the row can't be archived; disables the button and shows as its tooltip. */
  archiveBlockedReason?: string;
}

/** View, edit and archive buttons for a catalogue table row. */
export default function RowActions({
  name,
  onView,
  onEdit,
  onArchive,
  archiveBlockedReason,
}: RowActionsProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`View ${name}`}
        onClick={onView}
        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <Eye size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Edit ${name}`}
        onClick={onEdit}
        className="rounded p-1.5 text-[#1e3a8a] hover:bg-blue-50"
      >
        <Pencil size={18} aria-hidden="true" />
      </button>
      {/* The tooltip is on the wrapper because some browsers skip it on disabled buttons */}
      <span title={archiveBlockedReason} className="inline-flex">
        <button
          type="button"
          aria-label={
            archiveBlockedReason
              ? `Archive ${name} (unavailable: ${archiveBlockedReason})`
              : `Archive ${name}`
          }
          disabled={Boolean(archiveBlockedReason)}
          onClick={onArchive}
          className="rounded p-1.5 text-[#e42d2d] enabled:hover:bg-red-50 disabled:cursor-not-allowed disabled:text-red-300"
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </span>
    </div>
  );
}
