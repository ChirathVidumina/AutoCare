import { Trash2 } from "lucide-react";
import { VEHICLE_MAKES } from "../../constants/operations";
import type { FuelType, Transmission } from "../../types/operations";
import type {
  VehicleFieldErrors,
  VehicleFormValues,
} from "../../utils/customerValidation";
import FormField from "../ui/FormField";
import SegmentedControl from "../ui/SegmentedControl";

export interface VehicleFieldsProps {
  values: VehicleFormValues;
  errors: VehicleFieldErrors;
  index?: number;
  title?: string;
  canRemove?: boolean;
  onRemove?: () => void;
  onChange: <K extends keyof VehicleFormValues>(
    field: K,
    value: VehicleFormValues[K]
  ) => void;
}

const FUEL_OPTIONS: readonly FuelType[] = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSION_OPTIONS: readonly Transmission[] = ["Auto", "Manual"];

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2";

function inputBorder(hasError?: boolean) {
  return hasError
    ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100";
}

export default function VehicleFields({
  values,
  errors,
  index = 0,
  title,
  canRemove = false,
  onRemove,
  onChange,
}: VehicleFieldsProps) {
  const prefix = `veh-${index}`;

  return (
    <div className="space-y-4">
      {(title || canRemove) && (
        <div className="flex items-center justify-between gap-2">
          {title ? (
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#566174]">
              {title}
            </h4>
          ) : (
            <span />
          )}
          {canRemove && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
            >
              <Trash2 size={14} aria-hidden="true" />
              Remove vehicle
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Licence Plate"
          htmlFor={`${prefix}-plate`}
          required
          error={errors.plateNo}
        >
          <input
            id={`${prefix}-plate`}
            type="text"
            value={values.plateNo}
            onChange={(e) => onChange("plateNo", e.target.value)}
            placeholder="e.g. WP CAB-4521"
            className={`${baseInput} uppercase placeholder:normal-case ${inputBorder(
              Boolean(errors.plateNo)
            )}`}
          />
        </FormField>

        <FormField
          label="Make"
          htmlFor={`${prefix}-make`}
          required
          error={errors.make}
        >
          <select
            id={`${prefix}-make`}
            value={values.make}
            onChange={(e) => onChange("make", e.target.value)}
            className={`${baseInput} ${inputBorder(Boolean(errors.make))}`}
          >
            <option value="">Select Make</option>
            {VEHICLE_MAKES.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Model"
          htmlFor={`${prefix}-model`}
          required
          error={errors.model}
        >
          <input
            id={`${prefix}-model`}
            type="text"
            value={values.model}
            onChange={(e) => onChange("model", e.target.value)}
            placeholder="e.g. Aqua"
            className={`${baseInput} ${inputBorder(Boolean(errors.model))}`}
          />
        </FormField>

        <FormField label="Year" htmlFor={`${prefix}-year`} error={errors.year}>
          <input
            id={`${prefix}-year`}
            type="number"
            value={values.year}
            onChange={(e) => onChange("year", e.target.value)}
            placeholder="YYYY"
            className={`${baseInput} ${inputBorder(Boolean(errors.year))}`}
          />
        </FormField>

        <FormField label="Engine Type" htmlFor={`${prefix}-engine`}>
          <input
            id={`${prefix}-engine`}
            type="text"
            value={values.engineType}
            onChange={(e) => onChange("engineType", e.target.value)}
            placeholder="e.g. 1.5L Hybrid"
            className={`${baseInput} ${inputBorder(false)}`}
          />
        </FormField>

        <FormField
          label="VIN (optional)"
          htmlFor={`${prefix}-vin`}
          helper="17 characters"
          error={errors.vin}
        >
          <input
            id={`${prefix}-vin`}
            type="text"
            maxLength={17}
            value={values.vin}
            onChange={(e) => onChange("vin", e.target.value)}
            placeholder="17 characters"
            className={`${baseInput} uppercase placeholder:normal-case ${inputBorder(
              Boolean(errors.vin)
            )}`}
          />
        </FormField>

        <FormField label="Fuel Type">
          <SegmentedControl
            ariaLabel="Fuel Type"
            options={FUEL_OPTIONS}
            value={values.fuelType}
            onChange={(val) => onChange("fuelType", val)}
          />
        </FormField>

        <FormField label="Transmission">
          <SegmentedControl
            ariaLabel="Transmission"
            options={TRANSMISSION_OPTIONS}
            value={values.transmission}
            onChange={(val) => onChange("transmission", val)}
          />
        </FormField>
      </div>
    </div>
  );
}