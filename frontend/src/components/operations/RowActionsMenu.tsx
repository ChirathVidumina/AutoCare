import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, MoreVertical, Printer, XCircle } from "lucide-react";
import type { JobCard } from "../../types/operations";

export interface RowActionsMenuProps {
  job: JobCard;
  onRequestCancel: (job: JobCard) => void;
}

export default function RowActionsMenu({
  job,
  onRequestCancel,
}: RowActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const canCancel = job.status !== "Invoiced" && job.status !== "Cancelled";

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`More actions for ${job.id}`}
        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#111827]"
      >
        <MoreVertical size={16} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate(`/job-cards/${job.id}`);
            }}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-[#111827] hover:bg-slate-50"
          >
            <Eye size={15} aria-hidden="true" className="text-slate-500" />
            View
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate(`/job-cards/${job.id}?print=1`);
            }}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm text-[#111827] hover:bg-slate-50"
          >
            <Printer size={15} aria-hidden="true" className="text-slate-500" />
            Print
          </button>

          {canCancel && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onRequestCancel(job);
              }}
              className="flex w-full items-center gap-2 border-t border-slate-100 px-3.5 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <XCircle size={15} aria-hidden="true" />
              Cancel job
            </button>
          )}
        </div>
      )}
    </div>
  );
}