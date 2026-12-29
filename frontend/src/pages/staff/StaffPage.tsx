import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  UserRound,
} from "lucide-react";
import ArchiveItemDialog from "../../components/inventory/ArchiveItemDialog";
import StaffStatusBadge from "../../components/staff/StaffStatusBadge";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import StatCard from "../../components/ui/StatCard";
import Toast from "../../components/ui/Toast";
import { ROUTES } from "../../constants/routes";
import useStaff from "../../hooks/useStaff";
import { archiveStaffMember } from "../../mocks/staffStore";
import { SYSTEM_ROLES, type StaffMember } from "../../types/staff";
import { formatDate, formatPhone, fullName, initials } from "../../utils/formatters";
import {
  formatLastLogin,
  isLastActiveAdmin,
  joinedThisMonth,
  joinedThisQuarter,
  matchesStaff,
} from "../../utils/staffRules";

const PAGE_SIZE = 7;

const selectClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-[#111827] outline-none focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const footerText = "text-sm font-medium text-[#6b7280]";

/** Staff overview (A09.01) with the archive dialog (A09.08). */
export default function StaffPage() {
  const { staff: allStaff } = useStaff();
  const staff = allStaff.filter((member) => !member.archived);

  // Set by the add page after it sent an invite
  const navigate = useNavigate();
  const location = useLocation();
  const inviteSentTo = (location.state as { inviteSentTo?: string } | null)?.inviteSentTo;

  const [searchText, setSearchText] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [archiveTarget, setArchiveTarget] = useState<StaffMember | null>(null);

  // Summary card values
  const activeCount = staff.filter((member) => member.status === "active").length;
  const adminCount = staff.filter((member) => member.systemRole === "Administrator").length;
  const quarterCount = staff.filter((member) => joinedThisQuarter(member.joinedDate)).length;
  const newThisMonth = staff
    .map((member) => member.joinedDate)
    .filter((date) => joinedThisMonth(date))
    .sort();
  const latestJoined = newThisMonth.at(-1);

  const visibleStaff = staff.filter(
    (member) =>
      matchesStaff(member, searchText) &&
      (role === "all" || member.systemRole === role) &&
      (status === "all" || member.status === status)
  );
  const totalPages = Math.max(1, Math.ceil(visibleStaff.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStaff = visibleStaff.slice(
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
    if (archiveTarget) archiveStaffMember(archiveTarget.id);
    setArchiveTarget(null);
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Staff Overview</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Manage employees, their roles and system access
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.STAFF_ROLES}
            className="rounded-lg border border-[#d1d5db] bg-white px-5 py-3 text-sm font-semibold text-[#1e3a8a] hover:bg-slate-50"
          >
            Roles &amp; Permissions
          </Link>
          <Link
            to={ROUTES.NEW_STAFF}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
          >
            <Plus size={18} aria-hidden="true" />
            Add New Employee
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Staff"
          value={staff.length}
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
          label="Active Accounts"
          value={activeCount}
          icon={<UserCheck size={20} />}
          footer={<p className={footerText}>{staff.length - activeCount} inactive</p>}
        />
        <StatCard
          label="Administrators"
          value={adminCount}
          icon={<ShieldCheck size={20} />}
          footer={<p className={footerText}>Full system access</p>}
        />
        <StatCard
          label="New This Month"
          value={newThisMonth.length}
          icon={<UserPlus size={20} />}
          footer={
            <p className={footerText}>
              {latestJoined ? `Joined ${formatDate(latestJoined)}` : "No one joined yet"}
            </p>
          }
        />
      </div>

      {/* Search and filters */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <SearchInput
          value={searchText}
          onChange={changeFilter(setSearchText)}
          placeholder="Search name, email or phone number"
          className="min-w-56 sm:max-w-md"
        />
        <select
          aria-label="Filter by system role"
          value={role}
          onChange={(e) => changeFilter(setRole)(e.target.value)}
          className={selectClass}
        >
          <option value="all">System role: All</option>
          {SYSTEM_ROLES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => changeFilter(setStatus)(e.target.value)}
          className={selectClass}
        >
          <option value="all">Status: All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Staff table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full min-w-[1080px] text-left text-sm text-[#111827]">
          <thead className="text-[#6b7280]">
            <tr>
              {[
                "Staff ID",
                "Name",
                "Job title",
                "System Role",
                "Phone",
                "Joined",
                "Status",
                "Last Login",
                "Actions",
              ].map((heading) => (
                <th key={heading} scope="col" className="px-3 py-4 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageStaff.map((member) => {
              const name = fullName(member.firstName, member.lastName);
              const isAdmin = member.systemRole === "Administrator";
              const lastAdmin = isLastActiveAdmin(member, staff);
              return (
                <tr key={member.id} className="border-t border-slate-200">
                  <td className="whitespace-nowrap px-3 py-3">{member.id}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                          isAdmin ? "bg-[#facc15] text-[#1e3a8a]" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {initials(name)}
                      </span>
                      <div>
                        <p className="whitespace-nowrap font-medium">{name}</p>
                        <p className="text-xs text-[#6b7280]">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">{member.jobTitle}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${
                        isAdmin ? "bg-[#d5daea] text-[#1e3a8a]" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {member.systemRole}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{formatPhone(member.phone)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatDate(member.joinedDate)}</td>
                  <td className="px-3 py-3">
                    <StaffStatusBadge status={member.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatLastLogin(member.lastLoginAt)}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        to={ROUTES.STAFF_PROFILE(member.id)}
                        aria-label={`View ${name}`}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </Link>
                      <Link
                        to={`${ROUTES.STAFF_PROFILE(member.id)}?edit=1`}
                        aria-label={`Edit ${name}`}
                        className="rounded p-1.5 text-[#1e3a8a] hover:bg-blue-50"
                      >
                        <Pencil size={18} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Archive ${name}`}
                        disabled={lastAdmin}
                        title={
                          lastAdmin
                            ? "The last active administrator can't be archived"
                            : undefined
                        }
                        onClick={() => setArchiveTarget(member)}
                        className="rounded p-1.5 text-[#e52d2d] hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {pageStaff.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-[#6b7280]">
                  No staff found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        pageSize={PAGE_SIZE}
        total={visibleStaff.length}
        onPageChange={setPage}
      />

      {archiveTarget && (
        <ArchiveItemDialog
          itemName={fullName(archiveTarget.firstName, archiveTarget.lastName)}
          onCancel={() => setArchiveTarget(null)}
          onConfirm={handleArchive}
        />
      )}

      {inviteSentTo && (
        <Toast
          title="Staff member added and invite sent"
          detail={`${inviteSentTo} has 48 hours to open the link.`}
          onClose={() => navigate(ROUTES.STAFF, { replace: true, state: null })}
        />
      )}
    </div>
  );
}
