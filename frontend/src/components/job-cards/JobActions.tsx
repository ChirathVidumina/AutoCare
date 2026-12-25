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
  /** Set once an invoice exists for this job card. */
  invoiceId?: string;
  onComplete: () => void;
  onGenerateInvoice: () => void;
}

function ViewInvoiceLink({ invoiceId }: { invoiceId: string }) {
  return (
    <Link
      to={`/billing/${invoiceId}`}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172e6e]"
    >
      <Receipt size={17} aria-hidden="true" />
      View invoice
    </Link>
  );
}

export default function JobActions({
  job,
  invoiceId,
  onComplete,
  onGenerateInvoice,
}: JobActionsProps) {
  const editable = isJobCardEditable(job);
  const completable = canCompleteJob(job);
  const invoiceable = canCreateInvoice(job);
  const remaining = unfinishedTaskCount(job);

  if (job.status === "Invoiced") {
    return (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs print:hidden">
        {invoiceId && <ViewInvoiceLink invoiceId={invoiceId} />}
        <p className="text-center text-xs text-[#566174]">
          This job card has been invoiced and is read-only.
        </p>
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

      {invoiceId ? (
        <ViewInvoiceLink invoiceId={invoiceId} />
      ) : (
        // The tooltip sits on the wrapper because disabled buttons may not show their own
        <div title={invoiceable ? undefined : "Complete the job card to generate an invoice"}>
          <button
            type="button"
            disabled={!invoiceable}
            onClick={onGenerateInvoice}
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:pointer-events-none ${
              invoiceable
                ? "bg-[#1e3a8a] text-white hover:bg-[#172e6e]"
                : "border border-slate-300 bg-white text-slate-400"
            }`}
          >
            <Receipt size={17} aria-hidden="true" />
            Generate invoice
          </button>
          {!invoiceable && (
            <p className="mt-1.5 text-center text-xs text-[#566174]">
              Available after the job is completed.
            </p>
          )}
        </div>
      )}
    </div>
  );
}