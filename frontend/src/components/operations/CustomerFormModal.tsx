import { useReducer, type FormEvent } from "react";
import { Info, Plus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import {
  addCustomer,
  nextCustomerId,
  nextVehicleId,
  updateCustomer,
} from "../../mocks/customersData";
import type { Customer, Vehicle } from "../../types/operations";
import {
  hasWalkInFormErrors,
  toLocalPhoneInput,
  toStoredPhone,
  validatePersonalFields,
  validateWalkInForm,
  type PersonalFormValues,
  type VehicleFormValues,
  type WalkInFormErrors,
  type WalkInFormValues,
} from "../../utils/customerValidation";
import AuditLine from "../ui/AuditLine";
import Badge, { badgeToneFor } from "../ui/Badge";
import Modal from "../ui/Modal";
import PersonalFields from "./PersonalFields";
import VehicleFields from "./VehicleFields";

export interface CustomerFormModalProps {
  mode?: "add" | "edit";
  customer?: Customer;
  onClose: () => void;
  onSaved: (customer: Customer, vehicles: Vehicle[]) => void;
  onSavedCreateJob?: (customer: Customer, vehicle: Vehicle) => void;
}

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

function createEmptyVehicle(): VehicleFormValues {
  return {
    plateNo: "",
    make: "",
    model: "",
    year: "",
    engineType: "",
    vin: "",
    fuelType: "Petrol",
    transmission: "Auto",
  };
}

interface FormState {
  isEdit: boolean;
  existingId?: string;
  values: WalkInFormValues;
  errors: WalkInFormErrors;
  submitted: boolean;
}

type FormAction =
  | {
      type: "SET_FIELD";
      field: keyof PersonalFormValues;
      value: PersonalFormValues[keyof PersonalFormValues];
    }
  | {
      type: "SET_VEHICLE_FIELD";
      index: number;
      field: keyof VehicleFormValues;
      value: VehicleFormValues[keyof VehicleFormValues];
    }
  | { type: "ADD_VEHICLE" }
  | { type: "REMOVE_VEHICLE"; index: number }
  | { type: "SET_ERRORS"; errors: WalkInFormErrors };

function validateForMode(
  values: WalkInFormValues,
  isEdit: boolean,
  existingId?: string
): WalkInFormErrors {
  if (isEdit) {
    return { personal: validatePersonalFields(values, existingId), vehicles: [] };
  }
  return validateWalkInForm(values);
}

function initState(arg: { isEdit: boolean; customer?: Customer }): FormState {
  const { isEdit, customer } = arg;
  if (isEdit && customer) {
    return {
      isEdit: true,
      existingId: customer.id,
      values: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        phoneLocal: toLocalPhoneInput(customer.phone),
        email: customer.email ?? "",
        street: customer.street ?? "",
        city: customer.city ?? "",
        vehicles: [],
      },
      errors: { personal: {}, vehicles: [] },
      submitted: false,
    };
  }

  return {
    isEdit: false,
    values: {
      firstName: "",
      lastName: "",
      phoneLocal: "",
      email: "",
      street: "",
      city: "",
      vehicles: [createEmptyVehicle()],
    },
    errors: { personal: {}, vehicles: [{}] },
    submitted: false,
  };
}

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_FIELD": {
      const nextValues: WalkInFormValues = {
        ...state.values,
        [action.field]: action.value,
      };
      return {
        ...state,
        values: nextValues,
        errors: state.submitted
          ? validateForMode(nextValues, state.isEdit, state.existingId)
          : state.errors,
      };
    }
    case "SET_VEHICLE_FIELD": {
      const nextVehicles = state.values.vehicles.map((v, i) =>
        i === action.index ? { ...v, [action.field]: action.value } : v
      );
      const nextValues: WalkInFormValues = { ...state.values, vehicles: nextVehicles };
      return {
        ...state,
        values: nextValues,
        errors: state.submitted
          ? validateForMode(nextValues, state.isEdit, state.existingId)
          : state.errors,
      };
    }
    case "ADD_VEHICLE": {
      const nextVehicles = [...state.values.vehicles, createEmptyVehicle()];
      const nextValues: WalkInFormValues = { ...state.values, vehicles: nextVehicles };
      return {
        ...state,
        values: nextValues,
        errors: state.submitted
          ? validateForMode(nextValues, state.isEdit, state.existingId)
          : { ...state.errors, vehicles: [...state.errors.vehicles, {}] },
      };
    }
    case "REMOVE_VEHICLE": {
      const nextVehicles = state.values.vehicles.filter((_, i) => i !== action.index);
      const nextValues: WalkInFormValues = { ...state.values, vehicles: nextVehicles };
      return {
        ...state,
        values: nextValues,
        errors: state.submitted
          ? validateForMode(nextValues, state.isEdit, state.existingId)
          : {
              ...state.errors,
              vehicles: state.errors.vehicles.filter((_, i) => i !== action.index),
            },
      };
    }
    case "SET_ERRORS":
      return { ...state, errors: action.errors, submitted: true };
  }
}

export default function CustomerFormModal({
  mode = "add",
  customer,
  onClose,
  onSaved,
  onSavedCreateJob,
}: CustomerFormModalProps) {
  const { userRole } = useAuth();
  const isEdit = mode === "edit" && customer !== undefined;
  const isRegistered = isEdit && customer.type === "Registered";
  const isReadOnly = isRegistered && userRole !== "ADMIN";

  const [state, dispatch] = useReducer(
    formReducer,
    { isEdit, customer },
    initState
  );

  const commitSave = (openJobAfter: boolean) => {
    if (isReadOnly) return;

    const errors = validateForMode(state.values, isEdit, customer?.id);
    if (hasWalkInFormErrors(errors)) {
      dispatch({ type: "SET_ERRORS", errors });
      return;
    }

    const nowIso = new Date().toISOString().slice(0, 19);

    if (isEdit && customer) {
      const updated: Customer = {
        ...customer,
        firstName: state.values.firstName.trim(),
        lastName: state.values.lastName.trim(),
        phone: toStoredPhone(state.values.phoneLocal),
        email: isRegistered
          ? customer.email
          : state.values.email.trim() || undefined,
        street: state.values.street.trim() || undefined,
        city: state.values.city.trim() || undefined,
        audit: {
          ...customer.audit,
          updatedBy: MOCK_LOGGED_IN_STAFF,
          updatedAt: nowIso,
        },
      };
      updateCustomer(updated);
      onSaved(updated, []);
      return;
    }

    const audit = { createdBy: MOCK_LOGGED_IN_STAFF, createdAt: nowIso };
    const customerId = nextCustomerId();
    const baseVehNum = Number(nextVehicleId().replace("VEH-", "")) || 1;

    const newCustomer: Customer = {
      id: customerId,
      type: "Walk-in",
      firstName: state.values.firstName.trim(),
      lastName: state.values.lastName.trim(),
      phone: toStoredPhone(state.values.phoneLocal),
      email: state.values.email.trim() || undefined,
      street: state.values.street.trim() || undefined,
      city: state.values.city.trim() || undefined,
      archived: false,
      audit,
    };

    const newVehicles: Vehicle[] = state.values.vehicles.map((v, idx) => ({
      id: `VEH-${String(baseVehNum + idx).padStart(4, "0")}`,
      customerId,
      plateNo: v.plateNo.trim().toUpperCase(),
      make: v.make.trim(),
      model: v.model.trim(),
      year: v.year.trim() ? Number(v.year) : undefined,
      engineType: v.engineType.trim() || undefined,
      vin: v.vin.trim().toUpperCase() || undefined,
      fuelType: v.fuelType,
      transmission: v.transmission,
      audit,
    }));

    addCustomer(newCustomer, newVehicles);

    if (openJobAfter && onSavedCreateJob && newVehicles[0]) {
      onSavedCreateJob(newCustomer, newVehicles[0]);
    } else {
      onSaved(newCustomer, newVehicles);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitSave(false);
  };

  return (
    <Modal
      title={isEdit ? "Edit Customer" : "Add Walk-in Customer"}
      badge={
        !isEdit ? (
          <Badge tone="grey" dot>
            Walk-in
          </Badge>
        ) : undefined
      }
      subtitle={
        isEdit && customer ? (
          <span className="inline-flex items-center gap-2">
            <span className="font-medium text-[#566174]">{customer.id}</span>
            <Badge tone={badgeToneFor(customer.type)} dot>
              {customer.type}
            </Badge>
          </span>
        ) : (
          "Registered customers sign up from the customer app."
        )
      }
      size="lg"
      onClose={onClose}
      footer={
        isEdit ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            {!isReadOnly && (
              <button
                type="button"
                onClick={() => commitSave(false)}
                className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
              >
                Save Changes
              </button>
            )}
          </>
        ) : (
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
              onClick={() => commitSave(false)}
              className="rounded-lg border border-[#1e3a8a] bg-white px-4 py-2 text-sm font-medium text-[#1e3a8a] hover:bg-blue-50"
            >
              Save Customer
            </button>
            <button
              type="button"
              onClick={() => commitSave(true)}
              className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
            >
              Save & Create Job Card
            </button>
          </>
        )
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {isRegistered && (
          <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-[#1e3a8a]">
            <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>
              This customer manages their own details in the Auto Care app. Only admins can edit
              them here.
            </span>
          </div>
        )}

        <PersonalFields
          values={state.values}
          errors={state.errors.personal}
          disabled={isReadOnly}
          emailReadOnly={isRegistered}
          emailHelper={
            isRegistered
              ? "From the customer's account"
              : isEdit
                ? "For invoices and reminders. For app access, use Invite to app."
                : "For invoices and reminders. Not a login."
          }
          onChange={(field, value) => dispatch({ type: "SET_FIELD", field, value })}
          onNavigateProfile={onClose}
        />

        {!isEdit && (
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-4 text-sm font-semibold text-[#1e3a8a]">
              Vehicle Information
            </h3>

            <div className="space-y-6 divide-y divide-slate-200">
              {state.values.vehicles.map((vehicle, index) => (
                <div key={index} className={index > 0 ? "pt-5" : ""}>
                  <VehicleFields
                    index={index}
                    title={
                      state.values.vehicles.length > 1
                        ? `Vehicle ${index + 1}`
                        : undefined
                    }
                    values={vehicle}
                    errors={state.errors.vehicles[index] ?? {}}
                    canRemove={state.values.vehicles.length > 1}
                    onRemove={() => dispatch({ type: "REMOVE_VEHICLE", index })}
                    onChange={(field, value) =>
                      dispatch({ type: "SET_VEHICLE_FIELD", index, field, value })
                    }
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: "ADD_VEHICLE" })}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline"
            >
              <Plus size={15} aria-hidden="true" />
              Add another vehicle
            </button>
          </section>
        )}

        {isEdit && customer && <AuditLine audit={customer.audit} />}
      </form>
    </Modal>
  );
}