import { useReducer, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCustomerById,
  getVehiclesByCustomer,
} from "../../mocks/customersData";
import { addJobCard, nextJobCardId } from "../../mocks/jobCardsData";
import {
  getCatalogueServiceById,
  minutesToHours,
} from "../../mocks/serviceCatalogue";
import type { JobCard, JobTask } from "../../types/operations";
import {
  getLastRecordedMileage,
  hasNewJobCardErrors,
  validateNewJobCard,
  type NewJobCardErrors,
  type NewJobCardValues,
} from "../../utils/jobCardValidation";
import Modal from "../ui/Modal";
import CustomerFormModal from "./CustomerFormModal";
import CustomerPicker from "./CustomerPicker";
import VehicleFormModal from "./VehicleFormModal";
import VehiclePicker from "./VehiclePicker";
import VisitDetails from "./VisitDetails";

export interface CreateJobCardModalProps {
  onClose: () => void;
  initialCustomerId?: string;
  initialVehicleId?: string;
}

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

interface FormState {
  values: NewJobCardValues;
  errors: NewJobCardErrors;
  submitted: boolean;
}

type FormAction =
  | { type: "PICK_CUSTOMER"; customerId: string; vehicleId?: string }
  | { type: "CLEAR_CUSTOMER" }
  | { type: "PICK_VEHICLE"; vehicleId: string }
  | {
      type: "SET_FIELD";
      field: keyof NewJobCardValues;
      value: NewJobCardValues[keyof NewJobCardValues];
    }
  | { type: "TOGGLE_SERVICE"; serviceId: string }
  | { type: "SET_ERRORS"; errors: NewJobCardErrors };

function resolveDefaultVehicleId(customerId?: string, preferredVehicleId?: string): string {
  if (!customerId) return "";
  const list = getVehiclesByCustomer(customerId);
  if (preferredVehicleId && list.some((v) => v.id === preferredVehicleId)) {
    return preferredVehicleId;
  }
  return list.length === 1 ? list[0].id : "";
}

function initState(arg: {
  initialCustomerId?: string;
  initialVehicleId?: string;
}): FormState {
  const customerId = arg.initialCustomerId ?? "";
  const vehicleId = resolveDefaultVehicleId(customerId, arg.initialVehicleId);

  return {
    values: {
      customerId,
      vehicleId,
      mileageKm: "",
      fuelLevel: 0,
      issue: "",
      priority: "Normal",
      leadMechanic: "",
      serviceIds: [],
    },
    errors: {},
    submitted: false,
  };
}

function revalidateIfSubmitted(state: FormState, nextValues: NewJobCardValues): NewJobCardErrors {
  if (!state.submitted) return state.errors;
  return validateNewJobCard(nextValues, getLastRecordedMileage(nextValues.vehicleId));
}

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "PICK_CUSTOMER": {
      const vehicleId = resolveDefaultVehicleId(action.customerId, action.vehicleId);
      const nextValues: NewJobCardValues = {
        ...state.values,
        customerId: action.customerId,
        vehicleId,
      };
      return {
        ...state,
        values: nextValues,
        errors: revalidateIfSubmitted(state, nextValues),
      };
    }
    case "CLEAR_CUSTOMER": {
      const nextValues: NewJobCardValues = {
        ...state.values,
        customerId: "",
        vehicleId: "",
      };
      return {
        ...state,
        values: nextValues,
        errors: revalidateIfSubmitted(state, nextValues),
      };
    }
    case "PICK_VEHICLE": {
      const nextValues: NewJobCardValues = {
        ...state.values,
        vehicleId: action.vehicleId,
      };
      return {
        ...state,
        values: nextValues,
        errors: revalidateIfSubmitted(state, nextValues),
      };
    }
    case "SET_FIELD": {
      const nextValues: NewJobCardValues = {
        ...state.values,
        [action.field]: action.value,
      };
      return {
        ...state,
        values: nextValues,
        errors: revalidateIfSubmitted(state, nextValues),
      };
    }
    case "TOGGLE_SERVICE": {
      const exists = state.values.serviceIds.includes(action.serviceId);
      const serviceIds = exists
        ? state.values.serviceIds.filter((id) => id !== action.serviceId)
        : [...state.values.serviceIds, action.serviceId];
      const nextValues: NewJobCardValues = { ...state.values, serviceIds };
      return {
        ...state,
        values: nextValues,
        errors: revalidateIfSubmitted(state, nextValues),
      };
    }
    case "SET_ERRORS":
      return { ...state, errors: action.errors, submitted: true };
  }
}

export default function CreateJobCardModal({
  onClose,
  initialCustomerId,
  initialVehicleId,
}: CreateJobCardModalProps) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(
    formReducer,
    { initialCustomerId, initialVehicleId },
    initState
  );
  const [nestedModal, setNestedModal] = useState<"walkIn" | "vehicle" | null>(null);

  const selectedCustomer = getCustomerById(state.values.customerId);
  const customerVehicles = selectedCustomer
    ? getVehiclesByCustomer(selectedCustomer.id)
    : [];
  const lastRecordedMileage = getLastRecordedMileage(state.values.vehicleId);

  const commitCreate = () => {
    const errors = validateNewJobCard(state.values, lastRecordedMileage);
    if (hasNewJobCardErrors(errors)) {
      dispatch({ type: "SET_ERRORS", errors });
      return;
    }

    const nowIso = new Date().toISOString().slice(0, 19);
    const leadMechanic = state.values.leadMechanic.trim() || undefined;

    const tasks: JobTask[] = state.values.serviceIds.flatMap((serviceId, idx) => {
      const svc = getCatalogueServiceById(serviceId);
      if (!svc) return [];
      return [
        {
          id: `T-${idx + 1}`,
          serviceId: svc.id,
          name: svc.name,
          mechanic: leadMechanic,
          estHours: minutesToHours(svc.durationMin),
          labourCost: svc.labourCost,
          status: "Pending",
        },
      ];
    });

    const newJob: JobCard = {
      id: nextJobCardId(),
      customerId: state.values.customerId,
      vehicleId: state.values.vehicleId,
      status: leadMechanic ? "In progress" : "Open",
      priority: state.values.priority,
      issue: state.values.issue.trim(),
      notes: "",
      mileageKm: Number(state.values.mileageKm),
      fuelLevel: state.values.fuelLevel,
      leadMechanic,
      leadAssignedBy: leadMechanic ? MOCK_LOGGED_IN_STAFF : undefined,
      leadAssignedAt: leadMechanic ? nowIso : undefined,
      tasks,
      parts: [],
      audit: {
        createdBy: MOCK_LOGGED_IN_STAFF,
        createdAt: nowIso,
      },
    };

    addJobCard(newJob);
    onClose();
    navigate(`/job-cards/${newJob.id}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitCreate();
  };

  return (
    <>
      <Modal
        title="Create Job Card"
        size="lg"
        onClose={() => {
          if (!nestedModal) onClose();
        }}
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
              onClick={commitCreate}
              className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
            >
              Create Job Card
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <CustomerPicker
            selectedCustomer={selectedCustomer}
            error={state.errors.customerId}
            onSelect={(customer) =>
              dispatch({ type: "PICK_CUSTOMER", customerId: customer.id })
            }
            onClear={() => dispatch({ type: "CLEAR_CUSTOMER" })}
            onAddWalkIn={() => setNestedModal("walkIn")}
          />

          <VehiclePicker
            disabled={!selectedCustomer}
            vehicles={customerVehicles}
            selectedVehicleId={state.values.vehicleId}
            error={state.errors.vehicleId}
            onSelect={(vehicleId) =>
              dispatch({ type: "PICK_VEHICLE", vehicleId })
            }
            onAddVehicle={() => setNestedModal("vehicle")}
          />

          <VisitDetails
            values={state.values}
            errors={state.errors}
            lastRecordedMileage={lastRecordedMileage}
            onFieldChange={(field, value) =>
              dispatch({ type: "SET_FIELD", field, value })
            }
            onToggleService={(serviceId) =>
              dispatch({ type: "TOGGLE_SERVICE", serviceId })
            }
          />
        </form>
      </Modal>

      {nestedModal === "walkIn" && (
        <CustomerFormModal
          mode="add"
          onClose={() => setNestedModal(null)}
          onSaved={(customer, savedVehicles) => {
            setNestedModal(null);
            dispatch({
              type: "PICK_CUSTOMER",
              customerId: customer.id,
              vehicleId: savedVehicles[0]?.id,
            });
          }}
        />
      )}

      {nestedModal === "vehicle" && selectedCustomer && (
        <VehicleFormModal
          mode="add"
          customer={selectedCustomer}
          onClose={() => setNestedModal(null)}
          onSaved={(vehicle) => {
            setNestedModal(null);
            dispatch({ type: "PICK_VEHICLE", vehicleId: vehicle.id });
          }}
        />
      )}
    </>
  );
}