import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getVehicleById } from "../../mocks/customersData";
import { getJobCardTotals } from "../../mocks/jobCardsData";
import type { JobCard } from "../../types/operations";
import { formatDate, formatLKR } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface ServiceHistoryTableProps {
  jobs: JobCard[];
}

const PREVIEW_ROWS = 5;

export default function ServiceHistoryTable({ jobs }: ServiceHistoryTableProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleJobs = showAll ? jobs : jobs.slice(0, PREVIEW_ROWS);

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-[#111827]">Service History</h2>
        {jobs.length > PREVIEW_ROWS && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] hover:underline print:hidden"
          >
            {showAll ? "Show less" : "View all"}
            {!showAll && <ArrowRight size={14} aria-hidden="true" />}
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#566174]">
            <tr>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Job No</th>
              <th className="px-5 py-3">Vehicle</th>
              <th className="px-5 py-3">Services</th>
              <th className="px-5 py-3 text-right">Amount</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[#111827]">
            {visibleJobs.map((job) => {
              const vehicle = getVehicleById(job.vehicleId);
              const servicesText =
                job.tasks.length > 0
                  ? job.tasks.map((t) => t.name).join(", ")
                  : job.issue;
              const { grandTotal } = getJobCardTotals(job);

              return (
                <tr key={job.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#566174]">
                    {formatDate(job.audit.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <Link
                      to={`/job-cards/${job.id}`}
                      className="font-semibold text-[#1d4ed8] hover:underline"
                    >
                      {job.id}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium">
                    {vehicle?.plateNo ?? job.vehicleId}
                  </td>
                  <td className="max-w-xs px-5 py-3.5 text-[#566174]">
                    {servicesText}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-medium">
                    {formatLKR(grandTotal)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <Badge tone={badgeToneFor(job.status)} dot>
                      {job.status}
                    </Badge>
                  </td>
                </tr>
              );
            })}

            {jobs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#566174]">
                  No service visits recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}