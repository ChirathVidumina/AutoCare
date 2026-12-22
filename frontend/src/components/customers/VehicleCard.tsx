import { Car, Pencil } from "lucide-react";
import type { Vehicle } from "../../types/operations";
import { formatDate } from "../../utils/formatters";

export interface VehicleCardProps {
  vehicle: Vehicle;
  lastServiceDate: string | null;
  onNewJobCard: (vehicle: Vehicle) => void;
  onEdit: (vehicle: Vehicle) => void;
}

export default function VehicleCard({
  vehicle,
  lastServiceDate,
  onNewJobCard,
  onEdit,
}: VehicleCardProps) {
  const title = [vehicle.year, vehicle.make, vehicle.model]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex h-24 items-center justify-center rounded-lg bg-[#f5f7fb] text-[#1e3a8a]/60">
        <Car size={44} strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div className="mt-3 flex-1">
        <p className="text-sm font-bold text-[#111827]">{vehicle.plateNo}</p>
        <p className="mt-0.5 text-xs font-medium text-[#566174]">{title}</p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#566174]">
            {vehicle.fuelType}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#566174]">
            {vehicle.transmission}
          </span>
        </div>

        <p className="mt-3 text-xs text-[#566174]">
          VIN: <span className="font-medium text-[#111827]">{vehicle.vin || "—"}</span>
        </p>
        <p className="mt-1 text-xs text-[#566174]">
          Last service:{" "}
          <span className="font-medium text-[#111827]">
            {lastServiceDate ? formatDate(lastServiceDate) : "No services yet"}
          </span>
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 print:hidden">
        <button
          type="button"
          onClick={() => onNewJobCard(vehicle)}
          className="text-xs font-semibold text-[#1d4ed8] hover:underline"
        >
          New job card
        </button>

        <button
          type="button"
          onClick={() => onEdit(vehicle)}
          aria-label={`Edit ${vehicle.plateNo}`}
          title="Edit vehicle"
          className="rounded p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1e3a8a]"
        >
          <Pencil size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}