import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Save } from "lucide-react";
import MechanicNotFound from "../../components/mechanics/MechanicNotFound";
import {
  primaryButton,
  secondaryButton,
  staffInputClass,
} from "../../components/staff/staffStyles";
import AuditLine from "../../components/ui/AuditLine";
import FormField from "../../components/ui/FormField";
import { ROUTES } from "../../constants/routes";
import useMechanics from "../../hooks/useMechanics";
import { addMechanic, nextMechanicId, updateMechanic } from "../../mocks/mechanicsStore";
import {
  MECHANIC_LEVELS,
  SPECIALIZATIONS,
  SPECIALIZATION_CATEGORIES,
  type Mechanic,
} from "../../types/mechanic";
import {
  EMPTY_MECHANIC_FORM,
  assignmentsOf,
  toMechanicData,
  toMechanicForm,
  validateMechanicForm,
  type MechanicFormErrors,
  type MechanicFormValues,
} from "../../utils/mechanicRules";

/** Add a mechanic (A11.02). The same form edits one at /mechanics/:id/edit. */
export default function MechanicFormPage() {
  const { id } = useParams();
  const { mechanics } = useMechanics();
  if (!id) return <MechanicForm key="new" />;

  const mechanic = mechanics.find((item) => item.id === id && !item.archived);
  return mechanic ? <MechanicForm key={id} mechanic={mechanic} /> : <MechanicNotFound />;
}

function MechanicForm({ mechanic }: { mechanic?: Mechanic }) {
  const navigate = useNavigate();
  const { mechanics, assignments } = useMechanics();
  const [values, setValues] = useState<MechanicFormValues>(() =>
    mechanic ? toMechanicForm(mechanic) : EMPTY_MECHANIC_FORM
  );
  const [errors, setErrors] = useState<MechanicFormErrors>({});

  const onJob = mechanic !== undefined && assignmentsOf(mechanic, assignments).length > 0;
  const backTo = mechanic ? ROUTES.MECHANIC_PROFILE(mechanic.id) : ROUTES.MECHANICS;

  function setField<K extends keyof MechanicFormValues>(
    field: K,
    value: MechanicFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validateMechanicForm(values, mechanics, mechanic?.id);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      document.getElementById(`mechanic-${firstError}`)?.focus();
      return;
    }
    if (mechanic) updateMechanic(mechanic.id, toMechanicData(values));
    else addMechanic(toMechanicData(values));
    navigate(backTo);
  }

  /** Attributes every input shares. */
  const input = (field: keyof MechanicFormValues) => ({
    id: `mechanic-${field}`,
    required: true,
    "aria-invalid": Boolean(errors[field]),
    className: staffInputClass(Boolean(errors[field])),
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-h-full bg-[#f5f7fb] p-6 sm:p-8"
    >
      <h1 className="text-xl font-semibold text-[#111827]">
        {mechanic ? "Edit Mechanic" : "Add New Mechanic"}
      </h1>
      <p className="mt-0.5 text-sm text-[#566174]">
        {mechanic
          ? "Update the details used for assigning work"
          : "Add a mechanic so staff can assign them to jobs"}
      </p>
      <Link
        to={backTo}
        className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[#1e3a8a] hover:underline"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        {mechanic ? "Back to profile" : "Back to mechanics"}
      </Link>

      <div className="mt-5 grid gap-7">
        <section className="rounded-xl border border-slate-300 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[#111827]">Personal Information</h2>
          <p className="mt-1 text-sm text-[#6b7280]">
            Mechanics do not get a login. These details are used for assigning work and
            tracking performance.
          </p>
          <div className="mt-6 grid gap-x-9 gap-y-6 sm:grid-cols-2">
            <FormField label="Mechanic ID" htmlFor="mechanic-id">
              <input
                id="mechanic-id"
                readOnly
                value={mechanic?.id ?? nextMechanicId(mechanics)}
                className="w-full rounded-lg border border-[#d1d5db] bg-[#efefef] px-4 py-3 text-sm text-[#4b5563] outline-none"
              />
            </FormField>
            <FormField label="Full name" htmlFor="mechanic-name" required error={errors.name}>
              <input
                {...input("name")}
                type="text"
                maxLength={100}
                value={values.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="e.g. Tharindu Silva"
              />
            </FormField>
            <FormField
              label="Phone number"
              htmlFor="mechanic-phone"
              required
              error={errors.phone}
            >
              <input
                {...input("phone")}
                type="tel"
                value={values.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="e.g. +94 71 234 5678"
              />
            </FormField>
          </div>
        </section>

        <section className="rounded-xl border border-slate-300 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[#111827]">Work Information</h2>
          <div className="mt-6 grid gap-x-9 gap-y-6 sm:grid-cols-2">
            <FormField
              label="Specialization"
              htmlFor="mechanic-specialization"
              required
              error={errors.specialization}
              helper={
                values.specialization
                  ? `Service category: ${SPECIALIZATION_CATEGORIES[values.specialization].join(", ")}`
                  : undefined
              }
            >
              <select
                {...input("specialization")}
                value={values.specialization}
                onChange={(e) =>
                  setField(
                    "specialization",
                    e.target.value as MechanicFormValues["specialization"]
                  )
                }
              >
                <option value="">Select specialization</option>
                {SPECIALIZATIONS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              label="Joining date"
              htmlFor="mechanic-joinedDate"
              required
              error={errors.joinedDate}
            >
              <input
                {...input("joinedDate")}
                type="date"
                value={values.joinedDate}
                onChange={(e) => setField("joinedDate", e.target.value)}
              />
            </FormField>
            <FormField label="Status" htmlFor="mechanic-active" required>
              <select
                {...input("active")}
                disabled={onJob}
                value={onJob ? "on-job" : values.active ? "available" : "inactive"}
                onChange={(e) => setField("active", e.target.value === "available")}
              >
                {onJob && <option value="on-job">On a Job</option>}
                <option value="available">Available</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
            <FormField label="Level" htmlFor="mechanic-level" required error={errors.level}>
              <select
                {...input("level")}
                value={values.level}
                onChange={(e) =>
                  setField("level", e.target.value as MechanicFormValues["level"])
                }
              >
                <option value="">Select level</option>
                {MECHANIC_LEVELS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#6b7280]">
            "On a job" is set automatically while the mechanic has an active assignment, and
            clears when finished assignments are completed.
            <br />
            Level: Lead / Senior, Mechanic or Junior / Apprentice. Specialization matches a
            service category so Assign mechanic can suggest the right person.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5e7eb] bg-white px-5 py-4">
          {mechanic && <AuditLine audit={mechanic.audit} />}
          <div className="ml-auto flex flex-wrap gap-3">
            <Link to={backTo} className={secondaryButton}>
              Cancel
            </Link>
            <button type="submit" className={primaryButton}>
              <Save size={18} aria-hidden="true" />
              {mechanic ? "Save Changes" : "Save Mechanic"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
