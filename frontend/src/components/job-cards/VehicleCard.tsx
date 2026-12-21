import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getJobCardsByVehicle } from "../../mocks/jobCardsData";
import type { Vehicle } from "../../types/operations";
import { formatDate } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface VehicleCardProps {
  vehicle?: Vehicle;
  fallbackId: string;
  currentJobId: string;
  mileageKm: number;
  fuelLevel: number;
}

export default function VehicleCard({
  vehicle,
  fallbackId,
  currentJobId,
  mileageKm,
  fuelLevel,
}: VehicleCardProps) {
  const [showHistory, setShowHistory] = useState(false);

  if (!vehicle) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-[#111827]">Vehicle</h2>
        <p className="mt-3 text-sm text-[#566174]">Vehicle {fallbackId} not found.</p>
      </section>
    );
  }

  const title = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ");
  const previousJobs = getJobCardsByVehicle(vehicle.id).filter(
    (j) => j.id !== currentJobId
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#111827]">Vehicle</h2>
        <button
          type="button"
          onClick={() => setShowHistory((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] hover:underline print:hidden"
        >
          {showHistory ? "Hide history" : "History"}
          {!showHistory && <ArrowRight size={13} aria-hidden="true" />}
        </button>
      </div>

      <div className="mt-4">
        <p className="text-sm font-bold text-[#111827]">{vehicle.plateNo}</p>
        <p className="mt-0.5 text-xs text-[#566174]">{title}</p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#566174]">
            {vehicle.fuelType}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#566174]">
            {vehicle.transmission}
          </span>
        </div>

        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-[#566174]">VIN</dt>
            <dd className="font-medium text-[#111827]">{vehicle.vin || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#566174]">Mileage this visit</dt>
            <dd className="font-medium text-[#111827]">
              {mileageKm.toLocaleString()} km
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#566174]">Fuel level</dt>
            <dd className="flex items-center gap-2 font-medium text-[#111827]">
              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                <span
                  className="block h-full rounded-full bg-[#1e3a8a]"
                  style={{ width: `${Math.min(100, Math.max(0, fuelLevel))}%` }}
                />
              </span>
              {fuelLevel}%
            </dd>
          </div>
        </dl>

        {showHistory && (
          <div className="mt-4 border-t border-slate-200 pt-3">
            <p className="text-xs font-semibold text-[#566174]">Previous job cards</p>
            {previousJobs.length === 0 ? (
              <p className="mt-1 text-xs text-[#566174]">
                No previous job cards for this vehicle.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {previousJobs.map((h) => (
                  <li
                    key={h.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <Link
                      to={`/job-cards/${h.id}`}
                      className="font-semibold text-[#1d4ed8] hover:underline"
                    >
                      {h.id}
                    </Link>
                    <span className="text-[#566174]">
                      {formatDate(h.audit.createdAt)}
                    </span>
                    <Badge tone={badgeToneFor(h.status)} dot>
                      {h.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}