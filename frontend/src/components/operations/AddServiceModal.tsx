import { useMemo, useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { jobCards } from "../../mocks/jobCardsData";
import { mechanicsList } from "../../mocks/mechanics";
import {
  getCatalogueServiceById,
  minutesToHours,
  serviceCatalogue,
} from "../../mocks/serviceCatalogue";
import type { JobTask, TaskStatus } from "../../types/operations";
import { formatLKR } from "../../utils/formatters";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";
import SegmentedControl from "../ui/SegmentedControl";

export interface AddServiceModalProps {
  mode: "add" | "edit";
  initialTask?: JobTask;
  defaultMechanic?: string;
  onClose: () => void;
  onSave: (task: Omit<JobTask, "id"> & { id?: string }) => void;
}

type SourceMode = "catalogue" | "custom";

const SOURCE_OPTIONS: readonly { value: SourceMode; label: string }[] = [
  { value: "catalogue", label: "From catalogue" },
  { value: "custom", label: "Custom task" },
];

const STATUS_OPTIONS: readonly TaskStatus[] = ["Pending", "In progress", "Completed"];

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2";

function inputBorder(hasError?: boolean) {
  return hasError
    ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100";
}

interface ServiceErrors {
  serviceId?: string;
  name?: string;
  estHours?: string;
  actualHours?: string;
  labourCost?: string;
}

function getSuggestedMechanic(): { name: string; activeCount: number } | null {
  if (mechanicsList.length === 0) return null;

  const activeJobs = jobCards.filter(
    (j) => j.status === "Open" || j.status === "In progress"
  );

  const counts = mechanicsList.map((m) => {
    const activeTasks = activeJobs.reduce(
      (sum, j) =>
        sum +
        j.tasks.filter((t) => t.mechanic === m.name && t.status !== "Completed")
          .length,
      0
    );
    return { name: m.name, activeCount: activeTasks };
  });

  counts.sort((a, b) => a.activeCount - b.activeCount);
  return counts[0];
}

export default function AddServiceModal({
  mode,
  initialTask,
  defaultMechanic,
  onClose,
  onSave,
}: AddServiceModalProps) {
  const isEdit = mode === "edit" && initialTask !== undefined;

  const [sourceMode, setSourceMode] = useState<SourceMode>(() => {
    if (isEdit) return initialTask.serviceId ? "catalogue" : "custom";
    return "catalogue";
  });
  const [serviceId, setServiceId] = useState<string>(
    () => (isEdit ? initialTask.serviceId ?? "" : "")
  );
  const [name, setName] = useState<string>(() => (isEdit ? initialTask.name : ""));
  const [mechanic, setMechanic] = useState<string>(() =>
    isEdit ? initialTask.mechanic ?? "" : defaultMechanic ?? ""
  );
  const [estHours, setEstHours] = useState<string>(() =>
    isEdit ? String(initialTask.estHours) : ""
  );
  const [actualHours, setActualHours] = useState<string>(() =>
    isEdit && initialTask.actualHours !== undefined
      ? String(initialTask.actualHours)
      : ""
  );
  const [labourCost, setLabourCost] = useState<string>(() =>
    isEdit ? String(initialTask.labourCost) : ""
  );
  const [status, setStatus] = useState<TaskStatus>(() =>
    isEdit ? initialTask.status : "Pending"
  );
  const [errors, setErrors] = useState<ServiceErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const suggested = useMemo(() => getSuggestedMechanic(), []);

  const validate = (next: {
    sourceMode: SourceMode;
    serviceId: string;
    name: string;
    estHours: string;
    actualHours: string;
    labourCost: string;
  }): ServiceErrors => {
    const nextErrors: ServiceErrors = {};

    if (next.sourceMode === "catalogue") {
      if (!next.serviceId) {
        nextErrors.serviceId = "Select a service from the catalogue.";
      }
    } else if (!next.name.trim()) {
      nextErrors.name = "Service name is required.";
    }

    const estNum = Number(next.estHours);
    if (!next.estHours.trim() || Number.isNaN(estNum) || estNum <= 0) {
      nextErrors.estHours = "Enter estimated hours greater than 0.";
    }

    if (next.actualHours.trim()) {
      const actualNum = Number(next.actualHours);
      if (Number.isNaN(actualNum) || actualNum < 0) {
        nextErrors.actualHours = "Enter a valid non-negative number.";
      }
    }

    const costNum = Number(next.labourCost);
    if (!next.labourCost.trim() || Number.isNaN(costNum) || costNum < 0) {
      nextErrors.labourCost = "Enter a valid labour cost in LKR.";
    }

    return nextErrors;
  };

  const revalidate = (overrides?: Partial<{
    sourceMode: SourceMode;
    serviceId: string;
    name: string;
    estHours: string;
    actualHours: string;
    labourCost: string;
  }>) => {
    if (!submitted) return;
    setErrors(
      validate({
        sourceMode,
        serviceId,
        name,
        estHours,
        actualHours,
        labourCost,
        ...overrides,
      })
    );
  };

  const handleSourceChange = (nextMode: SourceMode) => {
    setSourceMode(nextMode);
    if (nextMode === "custom") {
      setServiceId("");
      revalidate({ sourceMode: nextMode, serviceId: "" });
    } else {
      revalidate({ sourceMode: nextMode });
    }
  };

  const handleCataloguePick = (pickedId: string) => {
    setServiceId(pickedId);
    const svc = getCatalogueServiceById(pickedId);
    if (svc) {
      const nextEst = String(minutesToHours(svc.durationMin));
      const nextCost = String(svc.labourCost);
      setName(svc.name);
      setEstHours(nextEst);
      setLabourCost(nextCost);
      revalidate({
        serviceId: pickedId,
        name: svc.name,
        estHours: nextEst,
        labourCost: nextCost,
      });
    } else {
      revalidate({ serviceId: pickedId });
    }
  };

  const commitSave = () => {
    const nextErrors = validate({
      sourceMode,
      serviceId,
      name,
      estHours,
      actualHours,
      labourCost,
    });
    setSubmitted(true);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const resolvedName =
      sourceMode === "catalogue"
        ? getCatalogueServiceById(serviceId)?.name ?? name.trim()
        : name.trim();

    onSave({
      id: isEdit ? initialTask.id : undefined,
      serviceId: sourceMode === "catalogue" ? serviceId : undefined,
      name: resolvedName,
      mechanic: mechanic.trim() || undefined,
      estHours: Number(estHours),
      actualHours: actualHours.trim() ? Number(actualHours) : undefined,
      labourCost: Number(labourCost),
      status,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitSave();
  };

  return (
    <Modal
      title={isEdit ? "Edit Service" : "Add Service"}
      subtitle={
        isEdit
          ? "Update task details, assigned mechanic, hours, or labour cost."
          : "Pick from the service catalogue or add a custom task."
      }
      size="md"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={commitSave}
            className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
          >
            {isEdit ? "Save Changes" : "Add Service"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField label="Task source">
          <SegmentedControl
            ariaLabel="Task source"
            options={SOURCE_OPTIONS}
            value={sourceMode}
            onChange={handleSourceChange}
          />
        </FormField>

        {sourceMode === "catalogue" ? (
          <FormField
            label="Service"
            htmlFor="svc-catalogue"
            required
            error={errors.serviceId}
          >
            <select
              id="svc-catalogue"
              value={serviceId}
              onChange={(e) => handleCataloguePick(e.target.value)}
              className={`${baseInput} ${inputBorder(Boolean(errors.serviceId))}`}
            >
              <option value="">Select a service...</option>
              {serviceCatalogue.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} — {formatLKR(svc.labourCost)} ({svc.durationMin} min)
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <FormField
            label="Custom task name"
            htmlFor="svc-custom-name"
            required
            error={errors.name}
          >
            <input
              id="svc-custom-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                revalidate({ name: e.target.value });
              }}
              placeholder="e.g. Inspect hybrid battery cooling fan"
              className={`${baseInput} ${inputBorder(Boolean(errors.name))}`}
            />
          </FormField>
        )}

        <div>
          <FormField label="Assign mechanic" htmlFor="svc-mechanic">
            <select
              id="svc-mechanic"
              value={mechanic}
              onChange={(e) => setMechanic(e.target.value)}
              className={`${baseInput} ${inputBorder(false)}`}
            >
              <option value="">Unassigned</option>
              {mechanicsList.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name} — {m.role}
                </option>
              ))}
            </select>
          </FormField>

          {suggested && mechanic !== suggested.name && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-[#1e3a8a]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={13} aria-hidden="true" />
                Suggested available: <strong>{suggested.name}</strong> (
                {suggested.activeCount}{" "}
                {suggested.activeCount === 1 ? "active task" : "active tasks"})
              </span>
              <button
                type="button"
                onClick={() => setMechanic(suggested.name)}
                className="font-semibold text-[#1d4ed8] hover:underline"
              >
                Assign
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Estimated hours"
            htmlFor="svc-est-hours"
            required
            error={errors.estHours}
          >
            <input
              id="svc-est-hours"
              type="number"
              min="0.1"
              step="0.25"
              value={estHours}
              onChange={(e) => {
                setEstHours(e.target.value);
                revalidate({ estHours: e.target.value });
              }}
              placeholder="e.g. 1.5"
              className={`${baseInput} ${inputBorder(Boolean(errors.estHours))}`}
            />
          </FormField>

          <FormField
            label="Actual hours (optional)"
            htmlFor="svc-actual-hours"
            error={errors.actualHours}
          >
            <input
              id="svc-actual-hours"
              type="number"
              min="0"
              step="0.25"
              value={actualHours}
              onChange={(e) => {
                setActualHours(e.target.value);
                revalidate({ actualHours: e.target.value });
              }}
              placeholder="e.g. 1.5"
              className={`${baseInput} ${inputBorder(Boolean(errors.actualHours))}`}
            />
          </FormField>
        </div>

        <FormField
          label="Labour cost"
          htmlFor="svc-labour-cost"
          required
          error={errors.labourCost}
        >
          <div
            className={`flex overflow-hidden rounded-lg border bg-[#f5f7fb] focus-within:bg-white focus-within:ring-2 ${
              errors.labourCost
                ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-100"
                : "border-slate-300 focus-within:border-[#1e3a8a] focus-within:ring-blue-100"
            }`}
          >
            <span className="flex items-center border-r border-slate-300 bg-slate-100 px-3 text-sm font-medium text-[#566174]">
              LKR
            </span>
            <input
              id="svc-labour-cost"
              type="number"
              min="0"
              step="50"
              value={labourCost}
              onChange={(e) => {
                setLabourCost(e.target.value);
                revalidate({ labourCost: e.target.value });
              }}
              placeholder="0"
              className="w-full bg-transparent px-3 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400"
            />
          </div>
        </FormField>

        <FormField label="Status">
          <SegmentedControl
            ariaLabel="Task status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
          />
        </FormField>
      </form>
    </Modal>
  );
}