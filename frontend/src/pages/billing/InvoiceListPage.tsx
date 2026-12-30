import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Trash2 } from "lucide-react";
import { archiveInvoice, invoices, calcTotals } from "../../mocks/billingMockData";
import StatusBadge from "../../components/booking-billing/StatusBadge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import SearchInput from "../../components/ui/SearchInput";
import type { Invoice, InvoiceStatus } from "../../types/billing";
import { formatDate, formatLKR } from "../../utils/formatters";
import { canArchiveInvoice, getDaysOverdue, getInvoiceStatus } from "../../utils/invoiceRules";

type InvoiceTab = "All" | InvoiceStatus;

const TABS: InvoiceTab[] = ["All", "Pending", "Overdue", "Paid", "Draft"];

const invoiceTotal = (inv: Invoice) =>
  formatLKR(calcTotals(inv.items, inv.taxRate, inv.discount, inv.serviceCharge).total);

export default function InvoiceListPage() {
  const [filters, setFilters] = useState<{ query: string; tab: InvoiceTab }>({
    query: "",
    tab: "All",
  });
  const [archiveTarget, setArchiveTarget] = useState<Invoice | null>(null);

  const visibleInvoices = invoices.filter((inv) => !inv.archived);
  const canArchiveTarget = archiveTarget !== null && canArchiveInvoice(archiveTarget);

  const countFor = (tab: InvoiceTab) =>
    tab === "All" ? visibleInvoices.length : visibleInvoices.filter((inv) => getInvoiceStatus(inv) === tab).length;

  const filtered = visibleInvoices.filter((inv) => {
    const text = [inv.id, inv.customer, inv.plate, inv.vehicle, inv.jobCardId, inv.customerPackageId]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return (
      text.includes(filters.query.trim().toLowerCase()) &&
      (filters.tab === "All" || getInvoiceStatus(inv) === filters.tab)
    );
  });

  // Closing the dialog re-renders the page, which refreshes the list and tab counts
  function handleArchive() {
    if (archiveTarget) archiveInvoice(archiveTarget.id);
    setArchiveTarget(null);
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">Billing – Invoices</h1>

      {/* Status tabs */}
      <div className="mb-4 flex flex-wrap gap-6 border-b border-slate-200">
        {TABS.map((tab) => {
          const active = filters.tab === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={active}
              onClick={() => setFilters((prev) => ({ ...prev, tab }))}
              className={`-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                active
                  ? "border-[#1e3a8a] text-[#1e3a8a]"
                  : "border-transparent text-[#566174] hover:text-[#111827]"
              }`}
            >
              {tab} ({countFor(tab)})
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex gap-3">
        <SearchInput
          value={filters.query}
          onChange={(query) => setFilters((prev) => ({ ...prev, query }))}
          placeholder="Search by invoice, customer, vehicle, plate or job card"
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Issue date</th>
              <th className="px-4 py-3">Due date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => {
              const daysOverdue = getDaysOverdue(inv);
              const canArchive = canArchiveInvoice(inv);
              return (
                <tr key={inv.id} className="border-t border-gray-100">
                  <td className="whitespace-nowrap px-4 py-3 font-medium">{inv.id}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p>{inv.source}</p>
                    <p className="text-xs text-gray-500">{inv.jobCardId ?? inv.customerPackageId}</p>
                  </td>
                  <td className="px-4 py-3">{inv.customer}</td>
                  <td className="px-4 py-3">{inv.vehicle ? `${inv.vehicle} (${inv.plate})` : "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(inv.date)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <p>{formatDate(inv.dueDate)}</p>
                    {filters.tab === "Overdue" && (
                      <p className="text-xs font-medium text-red-600">
                        {daysOverdue} {daysOverdue === 1 ? "day" : "days"} overdue
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {invoiceTotal(inv)}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={getInvoiceStatus(inv)} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/billing/${inv.id}`} className="flex items-center gap-1 text-blue-700 hover:underline">
                        <Eye className="h-4 w-4" /> View
                      </Link>
                      <button
                        type="button"
                        aria-label={`Archive ${inv.id}`}
                        disabled={!canArchive}
                        title={canArchive ? undefined : "Only paid invoices can be archived."}
                        onClick={() => setArchiveTarget(inv)}
                        className="rounded p-1.5 text-[#e42d2d] enabled:hover:bg-red-50 disabled:cursor-not-allowed disabled:text-red-300"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">No invoices found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {archiveTarget && (
        <ConfirmDialog
          title="Archive invoice?"
          message={
            <p>
              {archiveTarget.id} ({archiveTarget.customer}, {invoiceTotal(archiveTarget)}) will be
              hidden from lists. An admin can restore it later.
            </p>
          }
          rule="Only paid invoices can be archived."
          ruleTone={canArchiveTarget ? "muted" : "danger"}
          confirmLabel="Archive"
          confirmDisabled={!canArchiveTarget}
          onCancel={() => setArchiveTarget(null)}
          onConfirm={handleArchive}
        />
      )}
    </div>
  );
}
