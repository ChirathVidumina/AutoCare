import { useEffect, useReducer, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { createInvoiceFromJobCard, getInvoiceByJobCard } from "../../mocks/billingMockData";
import { getCustomerById, getVehicleById } from "../../mocks/customersData";
import {
  getJobCardById,
  getJobCardTotals,
  updateJobCard,
} from "../../mocks/jobCardsData";
import type { JobCard, JobPart, JobTask, TaskStatus } from "../../types/operations";
import { isJobCardEditable } from "../../utils/jobCardRules";
import CostSummary from "../../components/job-cards/CostSummary";
import CustomerCard from "../../components/job-cards/CustomerCard";
import JobActions from "../../components/job-cards/JobActions";
import JobCardHeader from "../../components/job-cards/JobCardHeader";
import LeadMechanicCard from "../../components/job-cards/LeadMechanicCard";
import PartsTable from "../../components/job-cards/PartsTable";
import TasksTable from "../../components/job-cards/TasksTable";
import VehicleCard from "../../components/job-cards/VehicleCard";
import AddPartModal from "../../components/operations/AddPartModal";
import AddServiceModal from "../../components/operations/AddServiceModal";
import InspectionPhotos from "../../components/operations/InspectionPhotos";
import AuditLine from "../../components/ui/AuditLine";
import "./jobCardPrint.css";

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

interface DetailState {
  job: JobCard;
  isDirty: boolean;
}

type DetailAction =
  | { type: "SET_NOTES"; notes: string }
  | { type: "SET_LEAD"; mechanic: string | undefined }
  | { type: "ADD_TASK"; task: JobTask }
  | { type: "UPDATE_TASK"; task: JobTask }
  | { type: "REMOVE_TASK"; taskId: string }
  | { type: "ADD_PART"; part: JobPart }
  | { type: "UPDATE_PART"; part: JobPart }
  | { type: "REMOVE_PART"; partNo: string }
  | { type: "COMPLETE" }
  | { type: "SAVE" };

type ServiceModalState =
  | { mode: "add" }
  | { mode: "edit"; task: JobTask }
  | null;

function nowIso(): string {
  return new Date().toISOString().slice(0, 19);
}

function nextTaskId(tasks: JobTask[]): string {
  const highest = Math.max(
    0,
    ...tasks.map((t) => Number(t.id.replace("T-", "")) || 0)
  );
  return `T-${highest + 1}`;
}

function detailReducer(state: DetailState, action: DetailAction): DetailState {
  const { job } = state;

  switch (action.type) {
    case "SET_NOTES":
      return { job: { ...job, notes: action.notes }, isDirty: true };
    case "SET_LEAD":
      return {
        job: {
          ...job,
          leadMechanic: action.mechanic,
          leadAssignedBy: action.mechanic ? MOCK_LOGGED_IN_STAFF : undefined,
          leadAssignedAt: action.mechanic ? nowIso() : undefined,
          status: job.status === "Open" && action.mechanic ? "In progress" : job.status,
        },
        isDirty: true,
      };
    case "ADD_TASK": {
      const nextStatus =
        job.status === "Open" && action.task.status !== "Pending"
          ? "In progress"
          : job.status;
      return {
        job: { ...job, tasks: [...job.tasks, action.task], status: nextStatus },
        isDirty: true,
      };
    }
    case "UPDATE_TASK": {
      const tasks = job.tasks.map((t) => (t.id === action.task.id ? action.task : t));
      const nextStatus =
        job.status === "Open" && action.task.status !== "Pending"
          ? "In progress"
          : job.status;
      return { job: { ...job, tasks, status: nextStatus }, isDirty: true };
    }
    case "REMOVE_TASK":
      return {
        job: { ...job, tasks: job.tasks.filter((t) => t.id !== action.taskId) },
        isDirty: true,
      };
    case "ADD_PART": {
      const exists = job.parts.some((p) => p.partNo === action.part.partNo);
      const parts = exists
        ? job.parts.map((p) =>
            p.partNo === action.part.partNo
              ? { ...p, qty: p.qty + action.part.qty }
              : p
          )
        : [...job.parts, action.part];
      return { job: { ...job, parts }, isDirty: true };
    }
    case "UPDATE_PART":
      return {
        job: {
          ...job,
          parts: job.parts.map((p) =>
            p.partNo === action.part.partNo ? action.part : p
          ),
        },
        isDirty: true,
      };
    case "REMOVE_PART":
      return {
        job: { ...job, parts: job.parts.filter((p) => p.partNo !== action.partNo) },
        isDirty: true,
      };
    case "COMPLETE": {
      const timestamp = nowIso();
      const completed: JobCard = {
        ...job,
        status: "Completed",
        completedAt: timestamp,
        audit: { ...job.audit, updatedBy: MOCK_LOGGED_IN_STAFF, updatedAt: timestamp },
      };
      updateJobCard(completed);
      return { job: completed, isDirty: false };
    }
    case "SAVE": {
      const saved: JobCard = {
        ...job,
        audit: { ...job.audit, updatedBy: MOCK_LOGGED_IN_STAFF, updatedAt: nowIso() },
      };
      updateJobCard(saved);
      return { job: saved, isDirty: false };
    }
  }
}

export default function JobCardDetailsPage() {
  const { id } = useParams();
  const job = getJobCardById(id);

  if (!job) {
    return (
      <div className="min-h-full bg-[#f5f7fb] p-8">
        <h1 className="text-xl font-semibold text-[#111827]">Job card not found</h1>
        <p className="mt-1 text-sm text-[#566174]">
          There is no job card with ID “{id}”.
        </p>
        <Link
          to="/job-cards"
          className="mt-4 inline-block text-sm font-medium text-[#1d4ed8] hover:underline"
        >
          ← Back to Job Cards
        </Link>
      </div>
    );
  }

  return <JobCardDetailsContent key={job.id} initialJob={job} />;
}

function JobCardDetailsContent({ initialJob }: { initialJob: JobCard }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, dispatch] = useReducer(detailReducer, {
    job: initialJob,
    isDirty: false,
  });
  const [savedMessage, setSavedMessage] = useState(false);
  const [serviceModal, setServiceModal] = useState<ServiceModalState>(null);
  const [addingPart, setAddingPart] = useState(false);

  const { job, isDirty } = state;
  const editable = isJobCardEditable(job);
  const customer = getCustomerById(job.customerId);
  const vehicle = getVehicleById(job.vehicleId);
  const totals = getJobCardTotals(job);
  const invoice = getInvoiceByJobCard(job.id);

  useEffect(() => {
    if (searchParams.get("print") === "1") {
      setSearchParams({}, { replace: true });
      const timer = setTimeout(() => window.print(), 150);
      return () => clearTimeout(timer);
    }
  }, [searchParams, setSearchParams]);

  const handleSave = () => {
    dispatch({ type: "SAVE" });
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2500);
  };

  const handleGenerateInvoice = () => {
    const created = createInvoiceFromJobCard(job.id, MOCK_LOGGED_IN_STAFF);
    if (created) navigate(`/billing/${created.id}`);
  };

  const handleTaskStatusChange = (task: JobTask, nextStatus: TaskStatus) => {
    dispatch({
      type: "UPDATE_TASK",
      task: {
        ...task,
        status: nextStatus,
        actualHours:
          nextStatus === "Completed" && task.actualHours === undefined
            ? task.estHours
            : task.actualHours,
      },
    });
  };

  const handleSaveService = (draft: Omit<JobTask, "id"> & { id?: string }) => {
    if (serviceModal?.mode === "edit" && draft.id) {
      dispatch({ type: "UPDATE_TASK", task: { ...draft, id: draft.id } });
    } else {
      dispatch({
        type: "ADD_TASK",
        task: { ...draft, id: nextTaskId(job.tasks) },
      });
    }
    setServiceModal(null);
  };

  const handleSavePart = (part: JobPart) => {
    dispatch({ type: "ADD_PART", part });
    setAddingPart(false);
  };

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <JobCardHeader
        job={job}
        isDirty={isDirty}
        savedMessage={savedMessage}
        isEditable={editable}
        onPrint={() => window.print()}
        onSave={handleSave}
      />

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <CustomerCard customer={customer} fallbackId={job.customerId} />
        <VehicleCard
          vehicle={vehicle}
          fallbackId={job.vehicleId}
          currentJobId={job.id}
          mileageKm={job.mileageKm}
          fuelLevel={job.fuelLevel}
        />
        <LeadMechanicCard
          leadMechanic={job.leadMechanic}
          assignedBy={job.leadAssignedBy}
          assignedAt={job.leadAssignedAt}
          isEditable={editable}
          onChangeLead={(mechanic) => dispatch({ type: "SET_LEAD", mechanic })}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-[#111827]">Issue Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-[#566174]">{job.issue}</p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <label htmlFor="jc-notes" className="block text-sm font-semibold text-[#111827]">
            Job notes (for mechanics)
          </label>
          <textarea
            id="jc-notes"
            rows={3}
            disabled={!editable}
            value={job.notes}
            onChange={(e) => dispatch({ type: "SET_NOTES", notes: e.target.value })}
            placeholder="Add notes for mechanics..."
            className="mt-2 w-full resize-y rounded-lg border border-slate-300 bg-[#f5f7fb] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a] focus:bg-white disabled:cursor-not-allowed disabled:text-[#566174]"
          />
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <TasksTable
            tasks={job.tasks}
            isEditable={editable}
            onAddService={() => setServiceModal({ mode: "add" })}
            onEditTask={(task) => setServiceModal({ mode: "edit", task })}
            onRemoveTask={(taskId) => dispatch({ type: "REMOVE_TASK", taskId })}
            onStatusChange={handleTaskStatusChange}
          />
          <PartsTable
            parts={job.parts}
            isEditable={editable}
            onAddPart={() => setAddingPart(true)}
            onRemovePart={(partNo) => dispatch({ type: "REMOVE_PART", partNo })}
          />
        </div>

        <div className="space-y-5 self-start">
          <CostSummary totals={totals} />
          <JobActions
            job={job}
            invoiceId={invoice?.id}
            onComplete={() => dispatch({ type: "COMPLETE" })}
            onGenerateInvoice={handleGenerateInvoice}
          />
        </div>
      </div>

      <InspectionPhotos readOnly={!editable} />
      <AuditLine audit={job.audit} includeTime className="mt-6" />

      {serviceModal && (
        <AddServiceModal
          key={serviceModal.mode === "edit" ? serviceModal.task.id : "add-service"}
          mode={serviceModal.mode}
          initialTask={serviceModal.mode === "edit" ? serviceModal.task : undefined}
          defaultMechanic={job.leadMechanic}
          onClose={() => setServiceModal(null)}
          onSave={handleSaveService}
        />
      )}

      {addingPart && (
        <AddPartModal
          existingParts={job.parts}
          onClose={() => setAddingPart(false)}
          onSave={handleSavePart}
        />
      )}
    </div>
  );
}