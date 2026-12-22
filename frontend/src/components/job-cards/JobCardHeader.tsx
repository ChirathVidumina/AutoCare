import { Link } from "react-router-dom";
import { ArrowLeft, Check, Printer, Save } from "lucide-react";
import type { JobCard } from "../../types/operations";
import { formatDateTime } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface JobCardHeaderProps {
  job: JobCard;
  isDirty: boolean;
  savedMessage: boolean;
  isEditable: boolean;
  onPrint: () => void;
  onSave: () => void;
}

export default function JobCardHeader({
  job,
  isDirty,
  savedMessage,
  isEditable,
  onPrint,
  onSave,
}: JobCardHeaderProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/job-cards"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline print:hidden"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Job Cards
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {savedMessage && (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"
            >
              <Check size={14} aria-hidden="true" />
              Saved
            </span>
          )}

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-slate-50"
          >
            <Printer size={16} aria-hidden="true" />
            Print
          </button>

          {isEditable && (
            <button
              type="button"
              disabled={!isDirty}
              onClick={onSave}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#172e6e] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Save size={16} aria-hidden="true" />
              Save Changes
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <h1 className="text-xl font-semibold text-[#111827]">{job.id}</h1>
        <Badge tone={badgeToneFor(job.status)} dot>
          {job.status}
        </Badge>
        <Badge tone={badgeToneFor(job.priority)} dot>
          {job.priority}
        </Badge>
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#566174]">
        <span>
          Created {formatDateTime(job.audit.createdAt)} by {job.audit.createdBy}
        </span>
        {job.completedAt && (
          <span className="font-medium text-emerald-700">
            Completed {formatDateTime(job.completedAt)}
          </span>
        )}
      </div>
    </div>
  );
}