import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { PackageLine, ServiceItem } from "../../types/catalogue";
import { formatDuration, getPackageTotals } from "../../utils/catalogueRules";
import { formatLKR } from "../../utils/formatters";
import SearchInput from "../ui/SearchInput";

export interface PackageBuilderProps {
  services: ServiceItem[];
  lines: PackageLine[];
  onChange: (lines: PackageLine[]) => void;
  error?: string;
}

const quantityButton =
  "flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-[#111827] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

/** Picks the services inside a package and how many of each. */
export default function PackageBuilder({
  services,
  lines,
  onChange,
  error,
}: PackageBuilderProps) {
  const [search, setSearch] = useState("");

  const keyword = search.trim().toLowerCase();
  const available = services.filter(
    (service) =>
      service.status === "Active" &&
      !lines.some((line) => line.serviceId === service.id) &&
      service.name.toLowerCase().includes(keyword)
  );
  const totals = getPackageTotals(lines, services);

  const setQuantity = (serviceId: string, quantity: number) =>
    onChange(
      lines.map((line) => (line.serviceId === serviceId ? { ...line, quantity } : line))
    );

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h4 className="mb-1.5 text-sm font-medium text-[#111827]">Available services</h4>
          <SearchInput value={search} onChange={setSearch} placeholder="Search services" />
          <ul className="mt-3 h-64 space-y-2 overflow-y-auto">
            {available.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  aria-label={`Add ${service.name}`}
                  onClick={() => onChange([...lines, { serviceId: service.id, quantity: 1 }])}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left hover:bg-slate-50"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-[#111827]">
                      {service.name}
                    </span>
                    <span className="block text-xs text-[#6b7280]">
                      {formatLKR(service.price)} • {formatDuration(service.duration)}
                    </span>
                  </span>
                  <Plus size={18} aria-hidden="true" className="shrink-0 text-[#1e3a8a]" />
                </button>
              </li>
            ))}
            {available.length === 0 && (
              <li className="py-8 text-center text-sm text-[#6b7280]">No services to add.</li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="mb-1.5 text-sm font-medium text-[#111827]">
            In this package ({totals.serviceCount})
          </h4>
          <ul
            className={`h-[310px] space-y-2 overflow-y-auto rounded-lg border bg-slate-50 p-3 ${
              error ? "border-red-500" : "border-slate-200"
            }`}
          >
            {lines.map((line) => {
              const service = services.find((s) => s.id === line.serviceId);
              const name = service?.name ?? line.serviceId;
              return (
                <li key={line.serviceId} className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[#111827]">{name}</p>
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      onClick={() =>
                        onChange(lines.filter((l) => l.serviceId !== line.serviceId))
                      }
                      className="rounded p-1 text-[#e42d2d] hover:bg-red-50"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Fewer ${name}`}
                        disabled={line.quantity <= 1}
                        onClick={() => setQuantity(line.serviceId, line.quantity - 1)}
                        className={quantityButton}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span className="min-w-6 text-center text-sm font-semibold text-[#111827]">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`More ${name}`}
                        onClick={() => setQuantity(line.serviceId, line.quantity + 1)}
                        className={quantityButton}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm text-[#111827]">
                      {formatLKR((service?.price ?? 0) * line.quantity)}
                    </span>
                  </div>
                </li>
              );
            })}
            {lines.length === 0 && (
              <li className="py-10 text-center text-sm text-[#6b7280]">
                Add services from the list.
              </li>
            )}
          </ul>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap justify-end gap-x-8 gap-y-1 text-sm text-[#566174]">
        <span>
          Total duration:{" "}
          <strong className="text-[#111827]">{formatDuration(totals.duration)}</strong>
        </span>
        <span>
          Services value: <strong className="text-[#111827]">{formatLKR(totals.value)}</strong>
        </span>
      </div>
    </div>
  );
}
