import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { customers, getVehiclesByCustomer } from "../../mocks/customersData";
import type { Customer } from "../../types/operations";
import { formatPhone, fullName } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface CustomerPickerProps {
  selectedCustomer?: Customer;
  error?: string;
  onSelect: (customer: Customer) => void;
  onClear: () => void;
  onAddWalkIn: () => void;
}

export default function CustomerPicker({
  selectedCustomer,
  error,
  onSelect,
  onClear,
  onAddWalkIn,
}: CustomerPickerProps) {
  const [query, setQuery] = useState("");

  const trimmed = query.trim().toLowerCase();
  const compact = trimmed.replace(/\s+/g, "");

  const matches = trimmed
    ? customers
        .filter((c) => !c.archived)
        .filter((c) => {
          const name = fullName(c.firstName, c.lastName).toLowerCase();
          const phone = c.phone.replace(/\s+/g, "").toLowerCase();
          const vehicles = getVehiclesByCustomer(c.id);
          const plateMatch = vehicles.some((v) =>
            v.plateNo.replace(/\s+/g, "").toLowerCase().includes(compact)
          );
          return (
            name.includes(trimmed) ||
            c.id.toLowerCase().includes(trimmed) ||
            phone.includes(compact) ||
            plateMatch
          );
        })
        .slice(0, 6)
    : [];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1e3a8a]">
          1
        </span>
        <h3 className="text-sm font-semibold text-[#111827]">Customer</h3>
      </div>

      {selectedCustomer ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#f5f7fb] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[#111827]">
              {fullName(selectedCustomer.firstName, selectedCustomer.lastName)}
            </span>
            <span className="text-[#566174]">· {selectedCustomer.id}</span>
            <span className="text-[#566174]">
              · {formatPhone(selectedCustomer.phone)}
            </span>
            <Badge tone={badgeToneFor(selectedCustomer.type)} dot>
              {selectedCustomer.type}
            </Badge>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuery("");
              onClear();
            }}
            className="text-xs font-semibold text-[#1d4ed8] hover:underline"
          >
            Change
          </button>
        </div>
      ) : (
        <div>
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer by phone, plate or name"
              aria-label="Search customer"
              className={`w-full rounded-lg border bg-[#f5f7fb] py-2.5 pl-10 pr-3 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 ${
                error
                  ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100"
              }`}
            />
          </div>

          {trimmed && (
            <ul className="mt-2 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
              {matches.map((c) => {
                const vehicles = getVehiclesByCustomer(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(c);
                        setQuery("");
                      }}
                      className="flex w-full flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-blue-50/60"
                    >
                      <div>
                        <span className="font-medium text-[#111827]">
                          {fullName(c.firstName, c.lastName)}
                        </span>
                        <span className="ml-2 text-xs text-[#566174]">
                          {c.id} · {formatPhone(c.phone)}
                        </span>
                        {vehicles.length > 0 && (
                          <p className="text-xs text-[#566174]">
                            {vehicles.map((v) => v.plateNo).join(", ")}
                          </p>
                        )}
                      </div>
                      <Badge tone={badgeToneFor(c.type)} dot>
                        {c.type}
                      </Badge>
                    </button>
                  </li>
                );
              })}

              {matches.length === 0 && (
                <li className="px-3.5 py-3 text-xs text-[#566174]">
                  No matching customers found.
                </li>
              )}
            </ul>
          )}

          <button
            type="button"
            onClick={onAddWalkIn}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] hover:underline"
          >
            <Plus size={14} aria-hidden="true" />
            New walk-in customer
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