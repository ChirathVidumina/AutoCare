import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { JOB_CARDS_PAGE_SIZE } from "../../constants/operations";
import { getCustomerById, getVehicleById } from "../../mocks/customersData";
import { getJobCardTotals } from "../../mocks/jobCardsData";
import type { JobCard, Priority } from "../../types/operations";
import { formatDate, formatLKR, fullName } from "../../utils/formatters";
import type { JobCardFilterState, JobCardTab } from "../../utils/jobCardFilters";
import Badge, { badgeToneFor } from "../ui/Badge";
import Pagination from "../ui/Pagination";
import RowActionsMenu from "./RowActionsMenu";

export interface JobCardsTableProps {
  allJobs: JobCard[];
  filteredJobs: JobCard[];
  filters: JobCardFilterState;
  mechanics: string[];
  onTabChange: (tab: JobCardTab) => void;
  onSearchChange: (value: string) => void;
  onPriorityChange: (value: "All" | Priority) => void;
  onMechanicChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
  onRequestCancel: (job: JobCard) => void;
}

const TABS: { value: JobCardTab; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Open", label: "Open" },
  { value: "In progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
  { value: "Invoiced", label: "Invoiced" },
  { value: "Cancelled", label: "Cancelled" },
];

export default function JobCardsTable({
  allJobs,
  filteredJobs,
  filters,
  mechanics,
  onTabChange,
  onSearchChange,
  onPriorityChange,
  onMechanicChange,
  onDateFromChange,
  onDateToChange,
  onClearFilters,
  onPageChange,
  onRequestCancel,
}: JobCardsTableProps) {
  const countFor = (tab: JobCardTab) =>
    tab === "All"
      ? allJobs.length
      : allJobs.filter((j) => j.status === tab).length;

  const hasActiveFilters =
    filters.search !== "" ||
    filters.priority !== "All" ||
    filters.mechanic !== "All" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "";

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOB_CARDS_PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const startIndex = (currentPage - 1) * JOB_CARDS_PAGE_SIZE;
  const pageRows = filteredJobs.slice(startIndex, startIndex + JOB_CARDS_PAGE_SIZE);

  return (
    <section className="mt-6">
      {/* Status Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-slate-200">
        {TABS.map(({ value, label }) => {
          const active = filters.tab === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onTabChange(value)}
              className={`-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                active
                  ? "border-[#1e3a8a] text-[#1e3a8a]"
                  : "border-transparent text-[#566174] hover:text-[#111827]"
              }`}
            >
              {label} ({countFor(value)})
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[260px] flex-1">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by job no, customer, phone or plate"
            aria-label="Search job cards"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onPriorityChange(e.target.value as "All" | Priority)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]"
        >
          <option value="All">Priority: All</option>
          <option value="High">High</option>
          <option value="Normal">Normal</option>
          <option value="Low">Low</option>
        </select>

        <select
          aria-label="Filter by mechanic"
          value={filters.mechanic}
          onChange={(e) => onMechanicChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]"
        >
          <option value="All">Mechanic: All</option>
          <option value="Unassigned">Unassigned</option>
          {mechanics.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-[#566174]">
          <input
            type="date"
            aria-label="From date"
            value={filters.dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="bg-transparent text-xs text-[#111827] outline-none"
          />
          <span className="text-slate-400">–</span>
          <input
            type="date"
            aria-label="To date"
            value={filters.dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="bg-transparent text-xs text-[#111827] outline-none"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-sm font-medium text-[#1d4ed8] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#566174]">
            <tr>
              <th className="px-4 py-3.5">Job No</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Vehicle</th>
              <th className="px-4 py-3.5">Services</th>
              <th className="px-4 py-3.5">Mechanic</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-4 py-3.5 text-right">Total</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[#111827]">
            {pageRows.map((job) => {
              const customer = getCustomerById(job.customerId);
              const vehicle = getVehicleById(job.vehicleId);
              const customerName = customer
                ? fullName(customer.firstName, customer.lastName)
                : job.customerId;
              const taskCount = job.tasks.length;
              const mechanicName = job.leadMechanic?.trim() || "Unassigned";
              const { grandTotal } = getJobCardTotals(job);

              return (
                <tr key={job.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Link
                      to={`/job-cards/${job.id}`}
                      className="font-semibold text-[#1d4ed8] hover:underline"
                    >
                      {job.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-medium">{customerName}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#111827]">
                      {vehicle?.plateNo ?? job.vehicleId}
                    </p>
                    {vehicle && (
                      <p className="text-xs text-[#566174]">
                        {vehicle.make} {vehicle.model}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#566174]">
                    {taskCount} {taskCount === 1 ? "service" : "services"}
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3.5 ${
                      mechanicName === "Unassigned"
                        ? "italic text-slate-400"
                        : "text-[#111827]"
                    }`}
                  >
                    {mechanicName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Badge tone={badgeToneFor(job.priority)} dot>
                      {job.priority}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <Badge tone={badgeToneFor(job.status)} dot>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[#566174]">
                    {formatDate(job.audit.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold">
                    {formatLKR(grandTotal)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/job-cards/${job.id}`}
                        className="text-sm font-medium text-[#1d4ed8] hover:underline"
                      >
                        View
                      </Link>
                      <RowActionsMenu job={job} onRequestCancel={onRequestCancel} />
                    </div>
                  </td>
                </tr>
              );
            })}

            {pageRows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center text-sm text-[#566174]">
                  No job cards found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={currentPage}
        pageSize={JOB_CARDS_PAGE_SIZE}
        total={filteredJobs.length}
        itemLabel="job cards"
        onPageChange={onPageChange}
      />
    </section>
  );
}