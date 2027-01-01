import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardCheck,
  Eye,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  UserCheck,
  UserRound,
  Wrench,
} from "lucide-react";
import ArchiveItemDialog from "../../components/inventory/ArchiveItemDialog";
import MechanicStatusBadge from "../../components/mechanics/MechanicStatusBadge";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import StatCard from "../../components/ui/StatCard";
import { ROUTES } from "../../constants/routes";
import useMechanics from "../../hooks/useMechanics";
import { archiveMechanic } from "../../mocks/mechanicsStore";
import { SPECIALIZATIONS, type Mechanic } from "../../types/mechanic";
import { formatDate, formatPhone } from "../../utils/formatters";
import {
  assignmentsOf,
  formatPercent,
  getMechanicStatus,
  matchesMechanic,
  percentChange,
  workLabel,
} from "../../utils/mechanicRules";
import { joinedThisQuarter } from "../../utils/staffRules";

const PAGE_SIZE = 7;

const selectClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-[#111827] outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const footerText = "text-sm font-medium text-[#6b7280]";

/** Mechanics overview (A11.01). */
export default function MechanicsPage() {
  const { mechanics: allMechanics, assignments } = useMechanics();
  const mechanics = allMechanics.filter((mechanic) => !mechanic.archived);

  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("all");
  const [specialization, setSpecialization] = useState("all");
  const [page, setPage] = useState(1);
  const [archiveTarget, setArchiveTarget] = useState<Mechanic | null>(null);

  // Summary card values
  const statuses = mechanics.map((mechanic) => getMechanicStatus(mechanic, assignments));
  const quarterCount = mechanics.filter((mechanic) =>
    joinedThisQuarter(mechanic.joinedDate)
  ).length;
  const jobsThisMonth = mechanics.reduce((sum, mechanic) => sum + mechanic.jobsThisMonth, 0);
  const jobsLastMonth = mechanics.reduce((sum, mechanic) => sum + mechanic.jobsLastMonth, 0);
  const jobsChange = percentChange(jobsThisMonth, jobsLastMonth);

  const visible = mechanics.filter(
    (mechanic) =>
      matchesMechanic(mechanic, searchText) &&
      (status === "all" || getMechanicStatus(mechanic, assignments) === status) &&
      (specialization === "all" || mechanic.specialization === specialization)
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageMechanics = visible.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Every filter change goes back to the first page
  function changeFilter(setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      setPage(1);
    };
  }

  function handleArchive() {
    if (archiveTarget) archiveMechanic(archiveTarget.id);
    setArchiveTarget(null);
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Mechanics Overview</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Manage your mechanics and track their work
          </p>
        </div>
        <Link
          to={ROUTES.NEW_MECHANIC}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Mechanic
        </Link>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Mechanics"
          value={mechanics.length}
          icon={<UserRound size={20} />}
          footer={
            quarterCount > 0 ? (
              <p className="flex items-center gap-2 text-sm font-semibold text-[#15803d]">
                <TrendingUp size={18} aria-hidden="true" />+{quarterCount} this quarter
              </p>
            ) : (
              <p className={footerText}>No one joined this quarter</p>
            )
          }
        />
        <StatCard
          label="Available Now"
          value={statuses.filter((item) => item === "available").length}
          icon={<UserCheck size={20} />}
          footer={<p className={footerText}>Ready for jobs</p>}
        />
        <StatCard
          label="On a Job"
          value={statuses.filter((item) => item === "on-job").length}
          icon={<Wrench size={20} />}
          footer={<p className={footerText}>Currently assigned</p>}
        />
        <StatCard
          label="Jobs This Month"
          value={jobsThisMonth}
          icon={<ClipboardCheck size={20} />}
          footer={
            jobsChange !== null && (
              <p className={footerText}>{formatPercent(jobsChange)} vs last month</p>
            )
          }
        />
      </div>

      {/* Search and filters */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <SearchInput
          value={searchText}
          onChange={changeFilter(setSearchText)}
          placeholder="Search by name or phone"
          className="min-w-56 sm:max-w-md"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => changeFilter(setStatus)(e.target.value)}
          className={selectClass}
        >
          <option value="all">Status: All</option>
          <option value="available">Available</option>
          <option value="on-job">On a Job</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          aria-label="Filter by specialization"
          value={specialization}
          onChange={(e) => changeFilter(setSpecialization)(e.target.value)}
          className={selectClass}
        >
          <option value="all">Specialization: All</option>
          {SPECIALIZATIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Mechanics table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full min-w-[1080px] text-left text-sm text-[#111827]">
          <thead className="text-[#6b7280]">
            <tr>
              {[
                "Mechanic ID",
                "Name",
                "Phone",
                "Specialization",
                "Joined",
                "Current work",
                "Jobs done",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap px-3 py-4 font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageMechanics.map((mechanic) => {
              const current = assignmentsOf(mechanic, assignments);
              const onJob = current.length > 0;
              return (
                <tr key={mechanic.id} className="border-t border-slate-200">
                  <td className="whitespace-nowrap px-3 py-3">{mechanic.id}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <p className="font-medium">{mechanic.name}</p>
                    <p className="text-xs text-[#6b7280]">{mechanic.level}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{formatPhone(mechanic.phone)}</td>
                  <td className="px-3 py-3">{mechanic.specialization}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDate(mechanic.joinedDate)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {onJob
                      ? current.map((assignment) => (
                          <p key={workLabel(assignment)}>
                            {assignment.reference.startsWith("LAS") && "Live assist · "}
                            {workLabel(assignment)}
                          </p>
                        ))
                      : "—"}
                  </td>
                  <td className="px-3 py-3">{mechanic.jobsDone.toLocaleString()}</td>
                  <td className="px-3 py-3">
                    <MechanicStatusBadge status={getMechanicStatus(mechanic, assignments)} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        to={ROUTES.MECHANIC_PROFILE(mechanic.id)}
                        aria-label={`View ${mechanic.name}`}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </Link>
                      <Link
                        to={ROUTES.EDIT_MECHANIC(mechanic.id)}
                        aria-label={`Edit ${mechanic.name}`}
                        className="rounded p-1.5 text-[#1e3a8a] hover:bg-blue-50"
                      >
                        <Pencil size={18} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Archive ${mechanic.name}`}
                        disabled={onJob}
                        title={onJob ? "Reassign the current work before archiving" : undefined}
                        onClick={() => setArchiveTarget(mechanic)}
                        className="rounded p-1.5 text-[#e52d2d] hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {pageMechanics.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-[#6b7280]">
                  No mechanics found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        pageSize={PAGE_SIZE}
        total={visible.length}
        onPageChange={setPage}
      />

      {archiveTarget && (
        <ArchiveItemDialog
          itemName={archiveTarget.name}
          onCancel={() => setArchiveTarget(null)}
          onConfirm={handleArchive}
        />
      )}
    </div>
  );
}
