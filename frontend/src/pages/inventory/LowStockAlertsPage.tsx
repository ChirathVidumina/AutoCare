import { useState } from "react";
import { Link } from "react-router-dom";
import { Box, ChevronLeft, Clock, Info, TriangleAlert } from "lucide-react";
import InventoryStatCard from "../../components/inventory/InventoryStatCard";
import StockStatusBadge from "../../components/inventory/StockStatusBadge";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import { ROUTES } from "../../constants/routes";
import useInventory from "../../hooks/useInventory";
import { ITEM_CATEGORIES } from "../../mocks/inventoryMockData";
import { getStockStatus } from "../../types/inventory";
import { toISODateString } from "../../utils/date";
import { formatDate } from "../../utils/formatters";
import { matchesItem, movementsInMonth } from "../../utils/inventoryRules";

const PAGE_SIZE = 6;

/** Items at or below their minimum level (A07.08). */
export default function LowStockAlertsPage() {
  const { items, movements } = useInventory();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const lowItems = items.filter(
    (item) => !item.archived && getStockStatus(item) !== "in-stock"
  );
  const outOfStockCount = lowItems.filter(
    (item) => getStockStatus(item) === "out-of-stock"
  ).length;
  const restockedCount = new Set(
    movementsInMonth(movements, toISODateString(new Date()))
      .filter((movement) => movement.type === "receipt")
      .map((movement) => movement.itemId)
  ).size;

  // Out of stock first, then the most recent alert
  const rows = lowItems
    .filter(
      (item) =>
        matchesItem(item, search) && (category === "all" || item.category === category)
    )
    .sort(
      (a, b) =>
        Number(b.quantity <= 0) - Number(a.quantity <= 0) ||
        (b.lastAlertAt ?? "").localeCompare(a.lastAlertAt ?? "")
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
      <h1 className="text-xl font-semibold text-[#111827]">Low Stock Alerts</h1>
      <p className="mt-0.5 text-sm text-[#566174]">
        Parts running below their minimum level
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <InventoryStatCard label="Low stock items" value={lowItems.length} icon={TriangleAlert} />
        <InventoryStatCard label="Out of stock" value={outOfStockCount} icon={Box} />
        <InventoryStatCard label="Restocked this month" value={restockedCount} icon={Clock} />
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by item or part number"
          className="min-w-56 max-w-md"
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-100"
        >
          <option value="all">Category: All parts</option>
          {ITEM_CATEGORIES.map((name) => (
            <option key={name} value={name}>
              Category: {name}
            </option>
          ))}
        </select>
      </div>

      {/* Alerts table */}
      <div className="mt-7 rounded-xl border border-[#e5e7eb] bg-white pb-5">
        <div className="overflow-x-auto rounded-t-xl">
          <table className="w-full min-w-[900px] text-left text-sm text-[#111827]">
            <thead className="bg-[#f5f7fb] text-[13px] text-[#6b7280]">
              <tr>
                {["Item ID", "Item", "Part number", "In stock", "Minimum", "Status", "Last alert", "Action"].map(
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
              {pageRows.map((item) => (
                <tr key={item.id} className="border-b border-[#e5e7eb]">
                  <td className="whitespace-nowrap py-3.5 pl-6 pr-4 font-semibold">{item.id}</td>
                  <td className="px-4 py-3.5">{item.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{item.partNumber}</td>
                  <td
                    className={`px-4 py-3.5 font-bold ${
                      item.quantity <= 0 ? "text-[#e52d2d]" : ""
                    }`}
                  >
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3.5">{item.lowStockAlert}</td>
                  <td className="px-4 py-3.5">
                    <StockStatusBadge status={getStockStatus(item)} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    {formatDate(item.lastAlertAt)}
                  </td>
                  <td className="py-3.5 pl-4 pr-6">
                    <Link
                      to={`${ROUTES.RECORD_MOVEMENT}?item=${item.id}`}
                      aria-label={`Restock ${item.name}`}
                      className="inline-flex rounded-lg border border-[#e5e7eb] bg-white px-6 py-2 text-sm font-semibold hover:bg-slate-50"
                    >
                      Restock
                    </Link>
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#6b7280]">
                    {lowItems.length === 0
                      ? "Every item is above its minimum level."
                      : "No items match these filters."}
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

      <p className="mt-6 flex items-center gap-2 text-[13px] text-[#6b7280]">
        <Info size={18} aria-hidden="true" className="shrink-0 text-[#1e3a8a]" />
        An alert is raised once when stock falls below the minimum level, not for every
        later use.
      </p>
    </div>
  );
}
