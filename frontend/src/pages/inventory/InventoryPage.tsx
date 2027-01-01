import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  Banknote,
  CircleAlert,
  Eye,
  Package,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import ArchiveItemDialog from "../../components/inventory/ArchiveItemDialog";
import ItemFormModal, { type ModalMode } from "../../components/inventory/ItemFormModal";
import ItemThumbnail from "../../components/inventory/ItemThumbnail";
import StockStatusBadge from "../../components/inventory/StockStatusBadge";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import StatCard from "../../components/ui/StatCard";
import { ROUTES } from "../../constants/routes";
import useInventory from "../../hooks/useInventory";
import {
  addInventoryItem,
  archiveInventoryItem,
  updateInventoryItem,
} from "../../mocks/inventoryStore";
import {
  getStockStatus,
  type InventoryItem,
  type ItemFormData,
  type StockStatus,
} from "../../types/inventory";
import { toISODateString } from "../../utils/date";
import { formatLKR } from "../../utils/formatters";
import {
  matchesItem,
  movementsInMonth,
  sortItems,
  type ItemSort,
} from "../../utils/inventoryRules";

const PAGE_SIZE = 7;

const sortLabels: Record<ItemSort, string> = {
  default: "Sort",
  name: "Name A–Z",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "quantity-asc": "Stock: low to high",
  "quantity-desc": "Stock: high to low",
};

const quantityStyles: Record<StockStatus, string> = {
  "in-stock": "text-[#111827]",
  "low-stock": "font-extrabold text-[#a16207]",
  "out-of-stock": "font-extrabold text-[#e42d2d]",
};

/** Inventory overview (A07.01) with the add, view, edit and archive dialogs. */
export default function InventoryPage() {
  const inventory = useInventory();
  const items = inventory.items.filter((item) => !item.archived);

  const [searchText, setSearchText] = useState("");
  const [sort, setSort] = useState<ItemSort>("default");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<{
    mode: ModalMode;
    item: InventoryItem | null;
  } | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<InventoryItem | null>(null);

  // Summary card values
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = items.filter(
    (item) => getStockStatus(item) !== "in-stock"
  ).length;
  const inventoryValue = items.reduce(
    (sum, item) => sum + item.price * Math.max(0, item.quantity),
    0
  );

  // Change in units since the start of this month
  const activeIds = new Set(items.map((item) => item.id));
  const monthChange = movementsInMonth(
    inventory.movements,
    toISODateString(new Date())
  )
    .filter((movement) => activeIds.has(movement.itemId))
    .reduce((sum, movement) => sum + movement.quantity, 0);
  const unitsAtMonthStart = totalUnits - monthChange;
  const trend =
    unitsAtMonthStart > 0 ? Math.round((monthChange / unitsAtMonthStart) * 100) : 0;
  const TrendIcon = trend < 0 ? TrendingDown : TrendingUp;

  const visibleItems = sortItems(
    items.filter((item) => matchesItem(item, searchText)),
    sort
  );
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = visibleItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Save handler: updates existing item or adds a new item
  function handleSave(data: ItemFormData) {
    if (modal?.mode === "edit" && modal.item) {
      updateInventoryItem(modal.item.id, data);
    } else {
      addInventoryItem(data);
    }
    setModal(null);
  }

  function handleArchive() {
    if (archiveTarget) archiveInventoryItem(archiveTarget.id);
    setArchiveTarget(null);
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Inventory Overview</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Manage items and view stock history
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.STOCK_MOVEMENTS}
            className="rounded-lg border border-[#d1d5db] bg-white px-5 py-3 text-sm font-semibold text-[#1e3a8a] hover:bg-slate-50"
          >
            Stock movements
          </Link>
          <button
            type="button"
            onClick={() => setModal({ mode: "add", item: null })}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
          >
            <Plus size={18} aria-hidden="true" />
            Add Item
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total Stock Items"
          value={totalUnits.toLocaleString()}
          icon={<Package size={20} />}
          footer={
            trend !== 0 && (
              <p
                className={`flex items-center gap-2 text-sm font-semibold ${
                  trend < 0 ? "text-red-600" : "text-[#15803d]"
                }`}
              >
                <TrendIcon size={18} aria-hidden="true" />
                {trend > 0 ? "+" : "−"}
                {Math.abs(trend)}%
                <span className="font-normal text-[#566174]">this month</span>
              </p>
            )
          }
        />

        <Link
          to={ROUTES.LOW_STOCK_ALERTS}
          className="rounded-xl transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
        >
          <StatCard
            label="Low Stock"
            value={lowStockCount}
            icon={<TriangleAlert size={20} className="text-[#e42d2d]" />}
            className="h-full"
            footer={
              lowStockCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                  <CircleAlert size={12} aria-hidden="true" />
                  Action Needed
                </span>
              )
            }
          />
        </Link>

        <StatCard
          label="Inventory Value"
          value={formatLKR(inventoryValue)}
          icon={<Banknote size={20} className="text-[#15803d]" />}
          footer={<p className="text-xs font-medium text-[#6b7280]">Updated just now</p>}
        />
      </div>

      {/* Search and sort */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <SearchInput
          value={searchText}
          onChange={(value) => {
            setSearchText(value);
            setPage(1);
          }}
          placeholder="Search items by name, part number"
          className="min-w-56"
        />
        {/* The native select covers the button so it works with keyboard and touch */}
        <div className="relative inline-flex items-center gap-3 rounded-lg bg-[#d5daea] px-5 py-2 text-sm font-medium text-[#111827] focus-within:ring-2 focus-within:ring-[#1e3a8a] hover:bg-[#c9d0e4]">
          <ArrowDownWideNarrow size={20} aria-hidden="true" />
          <span aria-hidden="true">{sortLabels[sort]}</span>
          <select
            aria-label="Sort items"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as ItemSort);
              setPage(1);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {(Object.keys(sortLabels) as ItemSort[]).map((key) => (
              <option key={key} value={key}>
                {key === "default" ? "Default order" : sortLabels[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Items table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm text-[#111827]">
          <thead className="text-[#6b7280]">
            <tr>
              <th scope="col" className="px-4 py-4 font-semibold">Item ID</th>
              <th scope="col" className="px-4 py-4 font-semibold">Photo</th>
              <th scope="col" className="px-4 py-4 font-semibold">Name</th>
              <th scope="col" className="px-4 py-4 font-semibold">Part number</th>
              <th scope="col" className="px-4 py-4 font-semibold">Unit price</th>
              <th scope="col" className="px-4 py-4 font-semibold">Quantity on hand</th>
              <th scope="col" className="px-4 py-4 font-semibold">Status</th>
              <th scope="col" className="px-4 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((item) => {
              const status = getStockStatus(item);
              return (
                <tr key={item.id} className="border-t border-slate-200">
                  <td className="whitespace-nowrap px-4 py-3">{item.id}</td>
                  <td className="px-4 py-3">
                    <ItemThumbnail imageUrl={item.imageUrl} />
                  </td>
                  <td className="px-4 py-3">{item.name}</td>
                  <td className="whitespace-nowrap px-4 py-3">{item.partNumber}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatLKR(item.price)}</td>
                  <td className={`px-4 py-3 ${quantityStyles[status]}`}>
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3">
                    <StockStatusBadge status={status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`View ${item.name}`}
                        onClick={() => setModal({ mode: "view", item })}
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => setModal({ mode: "edit", item })}
                        className="rounded p-1.5 text-[#1e3a8a] hover:bg-blue-50"
                      >
                        <Pencil size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Archive ${item.name}`}
                        onClick={() => setArchiveTarget(item)}
                        className="rounded p-1.5 text-[#e42d2d] hover:bg-red-50"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[#6b7280]">
                  No items found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        pageSize={PAGE_SIZE}
        total={visibleItems.length}
        onPageChange={setPage}
      />

      {/* Modal: only rendered when modal state is active */}
      {modal && (
        <ItemFormModal
          key={modal.item?.id ?? "new"}
          mode={modal.mode}
          item={modal.item}
          usedPartNumbers={items
            .filter((item) => item.id !== modal.item?.id)
            .map((item) => item.partNumber)}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onArchive={(item) => {
            setModal(null);
            setArchiveTarget(item);
          }}
        />
      )}

      {archiveTarget && (
        <ArchiveItemDialog
          itemName={archiveTarget.name}
          onCancel={() => setArchiveTarget(null)}
          onConfirm={handleArchive}
        />
      )}
    </div>
  );
}
