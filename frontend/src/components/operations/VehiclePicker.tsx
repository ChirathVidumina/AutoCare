import { Car, CheckCircle2, Plus } from "lucide-react";
import type { Vehicle } from "../../types/operations";

export interface VehiclePickerProps {
  disabled: boolean;
  vehicles: Vehicle[];
  selectedVehicleId: string;
  error?: string;
  onSelect: (vehicleId: string) => void;
  onAddVehicle: () => void;
}

export default function VehiclePicker({
  disabled,
  vehicles,
  selectedVehicleId,
  error,
  onSelect,
  onAddVehicle,
}: VehiclePickerProps) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white p-4 ${
        disabled ? "opacity-60" : ""
      }`}
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1e3a8a]">
          2
        </span>
        <h3 className="text-sm font-semibold text-[#111827]">Vehicle</h3>
      </div>

      {disabled ? (
        <p className="text-sm text-[#566174]">Select a customer first.</p>
      ) : (
        <div>
          {vehicles.length > 0 ? (
            <div
              role="radiogroup"
              aria-label="Select vehicle"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {vehicles.map((vehicle) => {
                const selected = vehicle.id === selectedVehicleId;
                const label = [vehicle.year, vehicle.make, vehicle.model]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={vehicle.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelect(vehicle.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-[#1e3a8a] bg-blue-50/40 ring-1 ring-[#1e3a8a]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f5f7fb] text-[#1e3a8a]">
                        <Car size={20} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#111827]">
                          {vehicle.plateNo}
                        </p>
                        <p className="truncate text-xs text-[#566174]">{label}</p>
                      </div>
                    </div>

                    {selected && (
                      <CheckCircle2
                        size={18}
                        aria-hidden="true"
                        className="shrink-0 text-[#1e3a8a]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#566174]">
              This customer has no vehicles yet. Add one below.
            </p>
          )}

          <button
            type="button"
            onClick={onAddVehicle}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] hover:underline"
          >
            <Plus size={14} aria-hidden="true" />
            Add vehicle
          </button>

          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
}