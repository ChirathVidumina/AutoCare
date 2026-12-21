import { X } from "lucide-react";
import { mechanicsList } from "../../mocks/mechanics";
import { serviceCatalogue } from "../../mocks/serviceCatalogue";
import type { Priority } from "../../types/operations";
import type {
  NewJobCardErrors,
  NewJobCardValues,
} from "../../utils/jobCardValidation";
import FormField from "../ui/FormField";
import SegmentedControl from "../ui/SegmentedControl";

export interface VisitDetailsProps {
  values: NewJobCardValues;
  errors: NewJobCardErrors;
  lastRecordedMileage: number | null;
  onFieldChange: <K extends keyof NewJobCardValues>(
    field: K,
    value: NewJobCardValues[K]
  ) => void;
  onToggleService: (serviceId: string) => void;
}

const PRIORITIES: readonly Priority[] = ["Low", "Normal", "High"];

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2";

function inputBorder(hasError?: boolean) {
  return hasError
    ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100";
}

export default function VisitDetails({
  values,
  errors,
  lastRecordedMileage,
  onFieldChange,
  onToggleService,
}: VisitDetailsProps) {
  const selectedServices = serviceCatalogue.filter((s) =>
    values.serviceIds.includes(s.id)
  );
  const unselectedServices = serviceCatalogue.filter(
    (s) => !values.serviceIds.includes(s.id)
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1e3a8a]">
          3
        </span>
        <h3 className="text-sm font-semibold text-[#111827]">This Visit</h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Mileage (km)"
            htmlFor="jc-mileage"
            required
            helper={
              lastRecordedMileage !== null
                ? `Last recorded: ${lastRecordedMileage.toLocaleString()} km`
                : undefined
            }
            error={errors.mileageKm}
          >
            <input
              id="jc-mileage"
              type="number"
              min="0"
              step="1"
              value={values.mileageKm}
              onChange={(e) => onFieldChange("mileageKm", e.target.value)}
              placeholder="e.g. 84210"
              className={`${baseInput} ${inputBorder(Boolean(errors.mileageKm))}`}
            />
          </FormField>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <label htmlFor="jc-fuel" className="font-medium text-[#111827]">
                Fuel level
              </label>
              <span className="font-semibold text-[#1e3a8a]">
                {values.fuelLevel}%
              </span>
            </div>
            <input
              id="jc-fuel"
              type="range"
              min="0"
              max="100"
              step="1"
              value={values.fuelLevel}
              onChange={(e) => onFieldChange("fuelLevel", Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-[#1e3a8a]"
            />
            <div className="mt-1 flex justify-between text-xs text-[#566174]">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <FormField
          label="Issue description"
          htmlFor="jc-issue"
          required
          error={errors.issue}
        >
          <textarea
            id="jc-issue"
            rows={3}
            value={values.issue}
            onChange={(e) => onFieldChange("issue", e.target.value)}
            placeholder="What is the customer reporting?"
            className={`${baseInput} resize-y ${inputBorder(Boolean(errors.issue))}`}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Priority">
            <SegmentedControl
              ariaLabel="Priority"
              options={PRIORITIES}
              value={values.priority}
              onChange={(val) => onFieldChange("priority", val)}
            />
          </FormField>

          <FormField label="Lead mechanic (optional)" htmlFor="jc-mechanic">
            <select
              id="jc-mechanic"
              value={values.leadMechanic}
              onChange={(e) => onFieldChange("leadMechanic", e.target.value)}
              className={`${baseInput} ${inputBorder(false)}`}
            >
              <option value="">Unassigned</option>
              {mechanicsList.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          label="Requested services (optional)"
          htmlFor="jc-services"
          helper="Each service becomes a task on the job card."
        >
          <div className="rounded-lg border border-slate-300 bg-[#f5f7fb] p-2.5">
            {selectedServices.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {selectedServices.map((service) => (
                  <span
                    key={service.id}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-[#1e3a8a]"
                  >
                    {service.name}
                    <button
                      type="button"
                      onClick={() => onToggleService(service.id)}
                      aria-label={`Remove ${service.name}`}
                      className="rounded-full p-0.5 hover:bg-blue-200"
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <select
              id="jc-services"
              value=""
              onChange={(e) => {
                if (e.target.value) onToggleService(e.target.value);
              }}
              className="w-full bg-transparent text-sm text-[#111827] outline-none"
            >
              <option value="">
                {unselectedServices.length > 0
                  ? "Select a service to add..."
                  : "All catalogue services selected"}
              </option>
              {unselectedServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — LKR {s.labourCost.toLocaleString()} ({s.durationMin} min)
                </option>
              ))}
            </select>
          </div>
        </FormField>
      </div>
    </section>
  );
}