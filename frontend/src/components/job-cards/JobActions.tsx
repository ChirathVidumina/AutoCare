import { Link } from "react-router-dom";
import { CheckCircle2, Receipt } from "lucide-react";
import type { JobCard } from "../../types/operations";
import {
  canCompleteJob,
  canCreateInvoice,
  isJobCardEditable,
  unfinishedTaskCount,
} from "../../utils/jobCardRules";

export interface JobActionsProps {
  job: JobCard;
  onComplete: () => void;
  onCreateInvoice: () => void;
}

export default function JobActions({
  job,
  onComplete,
  onCreateInvoice,
}: JobActionsProps) {
  const editable = isJobCardEditable(job);
  const completable = canCompleteJob(job);
  const invoiceable = canCreateInvoice(job);
  const remaining = unfinishedTaskCount(job);

  if (job.status === "Invoiced") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-[#566174] shadow-xs print:hidden">
        This job card has been invoiced and is read-only.{" "}
        <Link to="/billing" className="font-semibold text-[#1d4ed8] underline">
          View billing
        </Link>
      </div>
    );
  }

  if (job.status === "Cancelled") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-[#566174] shadow-xs print:hidden">
        This job card is cancelled and is read-only.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
      {editable && (
        <div>
          <button
            type="button"
            disabled={!completable}
            onClick={onComplete}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172e6e] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CheckCircle2 size={17} aria-hidden="true" />
            Complete Job
          </button>
          {!completable && (
            <p className="mt-1.5 text-center text-xs text-[#566174]">
              {job.tasks.length === 0
                ? "Add at least one service first."
                : `${remaining} ${remaining === 1 ? "service is" : "services are"} not completed yet.`}
            </p>
          )}
        </div>
      )}

      <div>
        <button
          type="button"
          disabled={!invoiceable}
          onClick={onCreateInvoice}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${
            invoiceable
              ? "bg-[#1e3a8a] text-white hover:bg-[#172e6e]"
              : "border border-slate-300 bg-white text-slate-400"
          }`}
        >
          <Receipt size={17} aria-hidden="true" />
          Create Invoice
        </button>
        {!invoiceable && (
          <p className="mt-1.5 text-center text-xs text-[#566174]">
            Available after the job is completed.
          </p>
        )}
      </div>
    </div>
  );
}