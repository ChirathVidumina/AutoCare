import { useReducer, useState } from "react";
import { Download, Plus } from "lucide-react";
import { getCustomerById, getVehicleById } from "../../mocks/customersData";
import { getJobCardTotals, jobCards, updateJobCard } from "../../mocks/jobCardsData";
import type { JobCard, Priority } from "../../types/operations";
import { toISODateString } from "../../utils/date";
import { formatDate, fullName } from "../../utils/formatters";
import {
  filterJobCards,
  initialJobCardFilters,
  type JobCardFilterState,
  type JobCardTab,
} from "../../utils/jobCardFilters";
import JobCardsTable from "../../components/operations/JobCardsTable";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Modal from "../../components/ui/Modal";
import StatCard from "../../components/ui/StatCard";

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

type FilterAction =
  | { type: "SET_TAB"; payload: JobCardTab }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_PRIORITY"; payload: "All" | Priority }
  | { type: "SET_MECHANIC"; payload: string }
  | { type: "SET_DATE_FROM"; payload: string }
  | { type: "SET_DATE_TO"; payload: string }
  | { type: "SET_PAGE"; payload: number }
  | { type: "CLEAR_FILTERS" };

function filterReducer(
  state: JobCardFilterState,
  action: FilterAction
): JobCardFilterState {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, tab: action.payload, page: 1 };
    case "SET_SEARCH":
      return { ...state, search: action.payload, page: 1 };
    case "SET_PRIORITY":
      return { ...state, priority: action.payload, page: 1 };
    case "SET_MECHANIC":
      return { ...state, mechanic: action.payload, page: 1 };
    case "SET_DATE_FROM":
      return { ...state, dateFrom: action.payload, page: 1 };
    case "SET_DATE_TO":
      return { ...state, dateTo: action.payload, page: 1 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "CLEAR_FILTERS":
      return { ...initialJobCardFilters, tab: state.tab };
  }
}

const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

export default function JobCardsPage() {
  const [filters, dispatch] = useReducer(filterReducer, initialJobCardFilters);
  const [, setVersion] = useState(0);
  const [creating, setCreating] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<JobCard | null>(null);

  const todayIso = toISODateString(new Date());

  // Stat card counts
  const totalCount = jobCards.length;
  const openCount = jobCards.filter((j) => j.status === "Open").length;
  const inProgressCount = jobCards.filter((j) => j.status === "In progress").length;
  const completedTodayCount = jobCards.filter(
    (j) => j.status === "Completed" && j.completedAt?.startsWith(todayIso)
  ).length;
  const highPriorityOpenCount = jobCards.filter(
    (j) =>
      j.priority === "High" &&
      (j.status === "Open" || j.status === "In progress")
  ).length;

  // Unique mechanic names for the filter dropdown
  const mechanics = Array.from(
    new Set(
      jobCards
        .map((j) => j.leadMechanic?.trim())
        .filter((m): m is string => Boolean(m))
    )
  ).sort();

  const filteredJobs = filterJobCards(jobCards, filters);

  const handleExportCsv = () => {
    const header = [
      "Job No",
      "Customer",
      "Phone",
      "Plate",
      "Vehicle",
      "Services",
      "Mechanic",
      "Priority",
      "Status",
      "Created",
      "Total (LKR)",
    ];

    const rows = filteredJobs.map((j) => {
      const customer = getCustomerById(j.customerId);
      const vehicle = getVehicleById(j.vehicleId);
      return [
        j.id,
        customer ? fullName(customer.firstName, customer.lastName) : j.customerId,
        customer?.phone ?? "",
        vehicle?.plateNo ?? "",
        vehicle ? `${vehicle.make} ${vehicle.model}` : "",
        j.tasks.length,
        j.leadMechanic ?? "Unassigned",
        j.priority,
        j.status,
        formatDate(j.audit.createdAt),
        getJobCardTotals(j).grandTotal.toFixed(2),
      ];
    });

    const csv = [header, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `job-cards-${todayIso}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget || cancelTarget.status === "Invoiced") return;
    const nowIso = new Date().toISOString().slice(0, 19);
    updateJobCard({
      ...cancelTarget,
      status: "Cancelled",
      audit: {
        ...cancelTarget.audit,
        updatedBy: MOCK_LOGGED_IN_STAFF,
        updatedAt: nowIso,
      },
    });
    setCancelTarget(null);
    setVersion((v) => v + 1);
  };

  const cancelCustomer = cancelTarget ? getCustomerById(cancelTarget.customerId) : undefined;
  const cancelVehicle = cancelTarget ? getVehicleById(cancelTarget.vehicleId) : undefined;
  const cancelCustomerName = cancelCustomer
    ? fullName(cancelCustomer.firstName, cancelCustomer.lastName)
    : cancelTarget?.customerId ?? "";

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Job Cards</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Track every vehicle in the workshop, from open to invoiced.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredJobs.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#111827] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} aria-hidden="true" />
            Export
          </button>

          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172e6e]"
          >
            <Plus size={18} aria-hidden="true" />
            New Job Card
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total Job Cards" value={totalCount} />
        <StatCard label="Open" value={openCount} />
        <StatCard label="In Progress" value={inProgressCount} />
        <StatCard label="Completed Today" value={completedTodayCount} />
        <StatCard
          label="High Priority Open"
          value={highPriorityOpenCount}
          valueClassName="text-red-600"
        />
      </div>

      {/* Tabs, Filters, Table, Pagination */}
      <JobCardsTable
        allJobs={jobCards}
        filteredJobs={filteredJobs}
        filters={filters}
        mechanics={mechanics}
        onTabChange={(payload) => dispatch({ type: "SET_TAB", payload })}
        onSearchChange={(payload) => dispatch({ type: "SET_SEARCH", payload })}
        onPriorityChange={(payload) => dispatch({ type: "SET_PRIORITY", payload })}
        onMechanicChange={(payload) => dispatch({ type: "SET_MECHANIC", payload })}
        onDateFromChange={(payload) => dispatch({ type: "SET_DATE_FROM", payload })}
        onDateToChange={(payload) => dispatch({ type: "SET_DATE_TO", payload })}
        onClearFilters={() => dispatch({ type: "CLEAR_FILTERS" })}
        onPageChange={(payload) => dispatch({ type: "SET_PAGE", payload })}
        onRequestCancel={(job) => setCancelTarget(job)}
      />

      {/* Cancel Job Dialog (A04.01b) */}
      {cancelTarget && (
        <ConfirmDialog
          title={`Cancel job card ${cancelTarget.id}?`}
          message={
            <p>
              <strong>
                {cancelCustomerName}
                {cancelVehicle ? ` · ${cancelVehicle.plateNo}` : ""}
              </strong>
              . The job card will be marked Cancelled. Invoiced job cards can't be
              cancelled.
            </p>
          }
          cancelLabel="Keep job"
          confirmLabel="Cancel job"
          onCancel={() => setCancelTarget(null)}
          onConfirm={handleConfirmCancel}
        />
      )}

      {/* Temporary placeholder until CreateJobCardModal is rebuilt in Step 9 */}
      {creating && (
        <Modal
          title="Create Job Card"
          size="sm"
          onClose={() => setCreating(false)}
          footer={
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
            >
              Close
            </button>
          }
        >
          <p className="text-sm text-[#566174]">
            The 3-step Create Job Card modal is built in Step 9.
          </p>
        </Modal>
      )}
    </div>
  );
}