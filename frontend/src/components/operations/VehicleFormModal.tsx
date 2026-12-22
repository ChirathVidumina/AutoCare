import { useState, type FormEvent } from "react";
import {
  addVehicle,
  nextVehicleId,
  updateVehicle,
} from "../../mocks/customersData";
import type { Customer, Vehicle } from "../../types/operations";
import {
  hasVehicleErrors,
  validateVehicleDraft,
  type VehicleFieldErrors,
  type VehicleFormValues,
} from "../../utils/customerValidation";
import { fullName } from "../../utils/formatters";
import AuditLine from "../ui/AuditLine";
import Modal from "../ui/Modal";
import VehicleFields from "./VehicleFields";

export interface VehicleFormModalProps {
  mode: "add" | "edit";
  customer: Customer;
  vehicle?: Vehicle;
  onClose: () => void;
  onSaved: (vehicle: Vehicle) => void;
}

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

function toFormValues(vehicle?: Vehicle): VehicleFormValues {
  if (!vehicle) {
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

  return {
    plateNo: vehicle.plateNo,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year !== undefined ? String(vehicle.year) : "",
    engineType: vehicle.engineType ?? "",
    vin: vehicle.vin ?? "",
    fuelType: vehicle.fuelType,
    transmission: vehicle.transmission,
  };
}

export default function VehicleFormModal({
  mode,
  customer,
  vehicle,
  onClose,
  onSaved,
}: VehicleFormModalProps) {
  const isEdit = mode === "edit" && vehicle !== undefined;
  const [values, setValues] = useState<VehicleFormValues>(() =>
    toFormValues(isEdit ? vehicle : undefined)
  );
  const [errors, setErrors] = useState<VehicleFieldErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (next: VehicleFormValues) =>
    validateVehicleDraft(next, {
      existingVehicleId: isEdit ? vehicle.id : undefined,
      existingVin: isEdit ? vehicle.vin : undefined,
      includePlateOwner: true,
    });

  const handleFieldChange = <K extends keyof VehicleFormValues>(
    field: K,
    value: VehicleFormValues[K]
  ) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) {
      setErrors(validate(next));
    }
  };

  const commitSave = () => {
    const nextErrors = validate(values);
    setSubmitted(true);
    setErrors(nextErrors);
    if (hasVehicleErrors(nextErrors)) return;

    const nowIso = new Date().toISOString().slice(0, 19);

    if (isEdit && vehicle) {
      const updated: Vehicle = {
        ...vehicle,
        plateNo: values.plateNo.trim().toUpperCase(),
        make: values.make.trim(),
        model: values.model.trim(),
        year: values.year.trim() ? Number(values.year) : undefined,
        engineType: values.engineType.trim() || undefined,
        vin: values.vin.trim().toUpperCase() || undefined,
        fuelType: values.fuelType,
        transmission: values.transmission,
        audit: {
          ...vehicle.audit,
          updatedBy: MOCK_LOGGED_IN_STAFF,
          updatedAt: nowIso,
        },
      };
      updateVehicle(updated);
      onSaved(updated);
      return;
    }

    const created: Vehicle = {
      id: nextVehicleId(),
      customerId: customer.id,
      plateNo: values.plateNo.trim().toUpperCase(),
      make: values.make.trim(),
      model: values.model.trim(),
      year: values.year.trim() ? Number(values.year) : undefined,
      engineType: values.engineType.trim() || undefined,
      vin: values.vin.trim().toUpperCase() || undefined,
      fuelType: values.fuelType,
      transmission: values.transmission,
      audit: {
        createdBy: MOCK_LOGGED_IN_STAFF,
        createdAt: nowIso,
      },
    };
    addVehicle(created);
    onSaved(created);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitSave();
  };

  return (
    <Modal
      title={isEdit ? "Edit Vehicle" : "Add Vehicle"}
      subtitle={`For ${fullName(customer.firstName, customer.lastName)} · ${customer.id}`}
      size="lg"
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
            {isEdit ? "Save Changes" : "Add Vehicle"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <VehicleFields
          values={values}
          errors={errors}
          onChange={handleFieldChange}
        />

        <p className="pt-1 text-xs text-[#566174]">
          Vehicle photos are added by registered customers in the Auto Care app.
        </p>

        {isEdit && vehicle && (
          <AuditLine audit={vehicle.audit} createdLabel="Added by" />
        )}
      </form>
    </Modal>
  );
}