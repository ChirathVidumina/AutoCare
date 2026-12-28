import type { ReactNode } from "react";
import type { Customer } from "../../types/operations";
import { formatDate, formatPhone } from "../../utils/formatters";

export interface ContactDetailsCardProps {
  customer: Customer;
  /** The App account box for walk-ins (M2-15), shown under the details. */
  appAccount?: ReactNode;
}

export default function ContactDetailsCard({ customer, appAccount }: ContactDetailsCardProps) {
  const isRegistered = customer.type === "Registered";

  const rows: [string, string][] = [
    ["Phone", formatPhone(customer.phone)],
    ["Email", customer.email || "—"],
    ["Street", customer.street || "—"],
    ["City", customer.city || "—"],
    [
      isRegistered ? "Registered on" : "Added on",
      formatDate(customer.audit.createdAt),
    ],
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-[#111827]">Contact Details</h2>
      </div>

      <dl className="space-y-4 p-5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-medium text-[#566174]">{label}</dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{value}</dd>
          </div>
        ))}
      </dl>

      {appAccount && <div className="px-5 pb-5">{appAccount}</div>}

      {isRegistered && (
        <div className="border-t border-slate-100 px-5 py-3.5">
          <p className="text-xs text-[#566174]">
            Customer updates these details in the Auto Care app.
          </p>
        </div>
      )}
    </section>
  );
}