import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import MechanicNotFound from "../../components/mechanics/MechanicNotFound";
import MechanicStatusBadge from "../../components/mechanics/MechanicStatusBadge";
import WorkTable from "../../components/mechanics/WorkTable";
import { secondaryButton } from "../../components/staff/staffStyles";
import AuditLine from "../../components/ui/AuditLine";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import StatCard from "../../components/ui/StatCard";
import { ROUTES } from "../../constants/routes";
import useMechanics from "../../hooks/useMechanics";
import { updateMechanic } from "../../mocks/mechanicsStore";
import type { CompletedWork } from "../../types/mechanic";
import { formatDate, formatPhone, initials } from "../../utils/formatters";
import {
  assignmentsOf,
  formatAssignedAt,
  formatPercent,
  getMechanicStatus,
  workLabel,
} from "../../utils/mechanicRules";

const RECENT_COUNT = 3;

const historyHeadings = ["Job / Task", "Vehicle", "Work", "Est. / Actual", "Completed"];

function historyRows(work: CompletedWork[]) {
  return work.map((item) => ({
    key: workLabel(item),
    cells: [
      workLabel(item),
      item.vehicle,
      item.work,
      `${item.estHours === undefined ? "—" : `${item.estHours} h`} / ${item.actualHours} h`,
      formatDate(item.completedAt),
    ],
  }));
}

/** Mechanic profile (A11.03). */
export default function MechanicProfilePage() {
  const { id } = useParams();
  const { mechanics, assignments, completedWork } = useMechanics();
  const [tab, setTab] = useState<"current" | "history">("current");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const mechanic = mechanics.find((item) => item.id === id && !item.archived);
  if (!mechanic) return <MechanicNotFound />;

  const current = assignmentsOf(mechanic, assignments);
  const history = completedWork
    .filter((work) => work.mechanicId === mechanic.id)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const time = mechanic.timeVsEstimate;
  const onJob = current.length > 0;

  const tabs = [
    { id: "current", label: `Current assignments (${current.length})` },
    { id: "history", label: "Work history" },
  ] as const;

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <h1 className="text-xl font-semibold text-[#111827]">Mechanic Profile</h1>
      <p className="mt-0.5 text-sm text-[#566174]">Details, current jobs and performance</p>
      <Link
        to={ROUTES.MECHANICS}
        className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[#1e3a8a] hover:underline"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Back to mechanics
      </Link>

      {/* Details */}
      <div className="mt-5 flex flex-wrap items-center gap-6 rounded-xl border border-slate-300 bg-white p-6 sm:px-8 sm:py-9">
        <span
          aria-hidden="true"
          className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full bg-[#facc15] text-3xl font-semibold text-[#1e3a8a]"
        >
          {initials(mechanic.name)}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-2xl font-semibold text-[#111827]">{mechanic.name}</p>
            <MechanicStatusBadge status={getMechanicStatus(mechanic, assignments)} />
          </div>
          <p className="mt-2 text-sm font-medium text-[#6b7280]">
            {mechanic.id} · {mechanic.specialization} · {mechanic.level}
          </p>
          <p className="mt-1.5 text-sm text-[#6b7280]">
            Phone {formatPhone(mechanic.phone)} · Joined {formatDate(mechanic.joinedDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 lg:ml-auto">
          <Link to={ROUTES.EDIT_MECHANIC(mechanic.id)} className={secondaryButton}>
            Edit details
          </Link>
          {mechanic.active ? (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg border border-[#e52d2d] bg-white px-6 py-3 text-sm font-semibold text-[#c62828] hover:bg-red-50"
            >
              Mark inactive
            </button>
          ) : (
            <button
              type="button"
              onClick={() => updateMechanic(mechanic.id, { active: true })}
              className="rounded-lg border border-[#15803d] bg-white px-6 py-3 text-sm font-semibold text-[#15803d] hover:bg-green-50"
            >
              Mark active
            </button>
          )}
        </div>
      </div>

      {/* Performance */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Jobs completed" value={mechanic.jobsDone.toLocaleString()} />
        <StatCard label="This month" value={mechanic.jobsThisMonth} />
        <StatCard
          label="Avg time vs estimate"
          value={time === undefined ? "—" : formatPercent(time)}
          valueClassName={
            !time ? "text-[#111827]" : time < 0 ? "text-[#15803d]" : "text-[#c62828]"
          }
        />
        <StatCard label="Live assists handled" value={mechanic.liveAssists} />
      </div>

      {/* Tabs */}
      <nav
        aria-label="Mechanic work"
        className="mt-7 flex gap-x-10 overflow-x-auto border-b border-slate-300"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === tab ? "true" : undefined}
            onClick={() => setTab(item.id)}
            className={`-mb-px shrink-0 border-b-[3px] pb-2.5 pr-5 text-sm font-semibold ${
              item.id === tab
                ? "border-[#1e3a8a] text-[#1e3a8a]"
                : "border-transparent text-[#6b7280] hover:text-[#1e3a8a]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "current" ? (
          <>
            <WorkTable
              label="Current assignments"
              headings={["Job / Task", "Vehicle", "Work", "Assigned by", "Assigned at", "Status"]}
              emptyText="No current assignments."
              rows={current.map((item) => ({
                key: workLabel(item),
                cells: [
                  workLabel(item),
                  item.vehicle,
                  item.work,
                  item.assignedBy,
                  formatAssignedAt(item.assignedAt),
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#fef3c7] px-2.5 py-1 text-xs font-semibold text-[#a16207]">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                    In Progress
                  </span>,
                ],
              }))}
            />
            <h2 className="mb-4 mt-7 text-lg font-semibold text-[#111827]">Recent work</h2>
            <WorkTable
              label="Recent work"
              headings={historyHeadings}
              emptyText="No finished work yet."
              rows={historyRows(history.slice(0, RECENT_COUNT))}
            />
          </>
        ) : (
          <WorkTable
            label="Work history"
            headings={historyHeadings}
            emptyText="No finished work yet."
            rows={historyRows(history)}
          />
        )}
      </div>

      <AuditLine audit={mechanic.audit} className="mt-6" />

      {confirmOpen && (
        <ConfirmDialog
          title={`Mark ${mechanic.name} inactive?`}
          message="Inactive mechanics can't be assigned to new work. You can mark them active again later."
          rule={
            onJob
              ? `${mechanic.name} is on a job (${current.map(workLabel).join(", ")}). Finish or reassign it first.`
              : undefined
          }
          ruleTone="danger"
          confirmLabel="Mark inactive"
          confirmDisabled={onJob}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            updateMechanic(mechanic.id, { active: false });
            setConfirmOpen(false);
          }}
        />
      )}
    </div>
  );
}
