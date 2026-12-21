import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Customer } from "../../types/operations";
import { formatPhone, fullName, initials } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface CustomerCardProps {
  customer?: Customer;
  fallbackId: string;
}

export default function CustomerCard({ customer, fallbackId }: CustomerCardProps) {
  if (!customer) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-[#111827]">Customer</h2>
        <p className="mt-3 text-sm text-[#566174]">Customer {fallbackId} not found.</p>
      </section>
    );
  }

  const name = fullName(customer.firstName, customer.lastName);
  const address = [customer.street, customer.city].filter(Boolean).join(", ");

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#111827]">Customer</h2>
        <Link
          to={`/customers/${customer.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] hover:underline print:hidden"
        >
          View profile
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1e3a8a] text-sm font-bold text-white">
          {initials(name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#111827]">{name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#566174]">
            <span>{customer.id}</span>
            <Badge tone={badgeToneFor(customer.type)} dot>
              {customer.type}
            </Badge>
          </div>
        </div>
      </div>

      <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
        <div className="flex justify-between gap-3">
          <dt className="text-[#566174]">Phone</dt>
          <dd className="font-medium text-[#111827]">{formatPhone(customer.phone)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#566174]">Email</dt>
          <dd className="truncate font-medium text-[#111827]">{customer.email || "—"}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#566174]">Address</dt>
          <dd className="text-right font-medium text-[#111827]">{address || "—"}</dd>
        </div>
      </dl>
    </section>
  );
}