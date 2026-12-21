import { useState } from "react";
import { getMechanicByName, mechanicsList } from "../../mocks/mechanics";
import { formatDateTime, initials } from "../../utils/formatters";

export interface LeadMechanicCardProps {
  leadMechanic?: string;
  assignedBy?: string;
  assignedAt?: string;
  isEditable: boolean;
  onChangeLead: (mechanicName: string | undefined) => void;
}

export default function LeadMechanicCard({
  leadMechanic,
  assignedBy,
  assignedAt,
  isEditable,
  onChangeLead,
}: LeadMechanicCardProps) {
  const [editing, setEditing] = useState(false);
  const mechanicInfo = getMechanicByName(leadMechanic);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#111827]">Lead Mechanic</h2>
        {isEditable && (
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="text-xs font-medium text-[#1d4ed8] hover:underline print:hidden"
          >
            {editing ? "Done" : "Change"}
          </button>
        )}
      </div>

      <div className="mt-4">
        {editing && isEditable ? (
          <select
            aria-label="Select lead mechanic"
            value={leadMechanic ?? ""}
            onChange={(e) => {
              onChangeLead(e.target.value || undefined);
              setEditing(false);
            }}
            className="w-full rounded-lg border border-slate-300 bg-[#f5f7fb] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a] focus:bg-white"
          >
            <option value="">Unassigned</option>
            {mechanicsList.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name} — {m.role}
              </option>
            ))}
          </select>
        ) : leadMechanic ? (
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-sm font-bold text-[#1e3a8a]">
                {initials(leadMechanic)}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#111827]">{leadMechanic}</p>
                <p className="text-xs text-[#566174]">
                  {mechanicInfo?.role ?? "Technician"}
                </p>
              </div>
            </div>
            {assignedBy && assignedAt && (
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-[#566174]">
                Assigned by {assignedBy} on {formatDateTime(assignedAt)}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm italic text-[#566174]">No lead mechanic assigned yet.</p>
        )}
      </div>
    </section>
  );
}