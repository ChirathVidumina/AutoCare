import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, CalendarDays, ChevronLeft, Plus, SlidersVertical } from "lucide-react";
import InventoryStatCard from "../../components/inventory/InventoryStatCard";
import MovementTypeBadge from "../../components/inventory/MovementTypeBadge";
import StockMovementsSkeleton from "../../components/inventory/StockMovementsSkeleton";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import { APP_CONFIG } from "../../constants/app";
import { ROUTES } from "../../constants/routes";
import useInventory from "../../hooks/useInventory";
import { getJobCardById } from "../../mocks/jobCardsData";
import type { StockMovementType } from "../../types/inventory";
import { toISODateString } from "../../utils/date";
import { formatDate } from "../../utils/formatters";
import {
  buildMovementRows,
  formatSignedQuantity,
  movementsInMonth,
} from "../../utils/inventoryRules";

const PAGE_SIZE = APP_CONFIG.DEFAULT_PAGE_SIZE;
const MOCK_LOAD_MS = 500;

function MovementReference({ reference }: { reference?: string }) {
  if (!reference) return <>—</>;
  if (!getJobCardById(reference)) {
    return <span className="font-semibold text-[#1e3a8a]">{reference}</span>;
  }
  return (
    <Link
      to={ROUTES.JOB_CARD_DETAILS(reference)}
      className="font-semibold text-[#1e3a8a] hover:underline"
    >
      {reference}
    </Link>
  );
}

/** Stock movements list (A07.05) and its loading state (A07.12). */
export default function StockMovementsPage() {
  const { items, movements } = useInventory();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all" | StockMovementType>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  // Stands in for inventoryService.getStockMovements() until the API is ready
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), MOCK_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const thisMonth = movementsInMonth(movements, toISODateString(new Date()));
  const received = thisMonth
    .filter((m) => m.type === "receipt")
    .reduce((sum, m) => sum + m.quantity, 0);
  const issued = thisMonth
    .filter((m) => m.type === "issue" || m.type === "consumption")
    .reduce((sum, m) => sum - m.quantity, 0);
  const adjustments = thisMonth.filter((m) => m.type === "adjustment").length;

  const keyword = search.trim().toLowerCase();
  const rows = buildMovementRows(movements, items).filter(
    (row) =>
      (type === "all" || row.type === type) &&
      (!dateFrom || row.date >= dateFrom) &&
      (!dateTo || row.date <= dateTo) &&
      (row.itemName.toLowerCase().includes(keyword) ||
        (row.reference ?? "").toLowerCase().includes(keyword))
  );
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <Link
        to={ROUTES.INVENTORY}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#6b7280] hover:text-[#1e3a8a]"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        Inventory
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Stock Movements</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Track every receipt, issue and adjustment
          </p>
        </div>
        <Link
          to={ROUTES.RECORD_MOVEMENT}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
        >
          <Plus size={18} aria-hidden="true" />
          Record movement
        </Link>
      </div>

      {loading ? (
        <StockMovementsSkeleton />
      ) : (
        <>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <InventoryStatCard label="Received this month" value={received} icon={ArrowDown} />
            <InventoryStatCard label="Issued to job cards" value={issued} icon={ArrowUp} />
            <InventoryStatCard label="Adjustments" value={adjustments} icon={SlidersVertical} />
          </div>

          {/* Filters */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search by item or reference"
              className="min-w-56 max-w-md"
            />
            <select
              aria-label="Filter by movement type"
              value={type}
              onChange={(e) => {
                setType(e.target.value as "all" | StockMovementType);
                setPage(1);
              }}
              className="rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">Type: All</option>
              <option value="receipt">Type: Receipt</option>
              <option value="issue">Type: Issue</option>
              <option value="consumption">Type: Consumption</option>
              <option value="adjustment">Type: Adjustment</option>
            </select>
            <div
              role="group"
              aria-label="Filter by date"
              className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-sm text-[#111827] focus-within:border-[#1e3a8a] focus-within:ring-2 focus-within:ring-blue-100"
            >
              <CalendarDays size={18} aria-hidden="true" className="text-[#6b7280]" />
              <input
                type="date"
                aria-label="From date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent outline-none"
              />
              <span aria-hidden="true">–</span>
              <input
                type="date"
                aria-label="To date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Movements table */}
          <div className="mt-7 rounded-xl border border-[#e5e7eb] bg-white pb-5">
            <div className="overflow-x-auto rounded-t-xl">
              <table className="w-full min-w-[860px] text-left text-sm text-[#111827]">
                <thead className="bg-[#f5f7fb] text-[13px] text-[#6b7280]">
                  <tr>
                    {["Date", "Item", "Type", "Qty", "Balance", "Reference", "Recorded by"].map(
                      (heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-4 py-4 font-semibold first:pl-6 last:pr-6"
                        >
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr key={row.id} className="border-b border-[#e5e7eb]">
                      <td className="whitespace-nowrap py-[18px] pl-6 pr-4">
                        {formatDate(row.date)}
                      </td>
                      <td className="px-4 py-[18px]">{row.itemName}</td>
                      <td className="px-4 py-[18px]">
                        <MovementTypeBadge type={row.type} />
                      </td>
                      <td
                        className={`px-4 py-[18px] text-[15px] font-bold ${
                          row.quantity < 0 ? "text-[#e52d2d]" : "text-[#15803d]"
                        }`}
                      >
                        {formatSignedQuantity(row.quantity)}
                      </td>
                      <td className="px-4 py-[18px]">{row.balance}</td>
                      <td className="whitespace-nowrap px-4 py-[18px]">
                        <MovementReference reference={row.reference} />
                      </td>
                      <td className="py-[18px] pl-4 pr-6">{row.recordedBy}</td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#6b7280]">
                        No movements match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-6">
              <Pagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={rows.length}
                onPageChange={setPage}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
