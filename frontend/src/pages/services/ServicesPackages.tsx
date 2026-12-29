import { useState } from "react";
import { Link } from "react-router-dom";
import { Package, Plus, TrendingUp, Wrench } from "lucide-react";
import CatalogueStatusBadge from "../../components/catalogue/CatalogueStatusBadge";
import CatalogueTabs from "../../components/catalogue/CatalogueTabs";
import RowActions from "../../components/catalogue/RowActions";
import ServiceForm from "../../components/catalogue/ServiceForm";
import ViewServiceModal from "../../components/catalogue/ViewServiceModal";
import Badge from "../../components/ui/Badge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import StatCard from "../../components/ui/StatCard";
import { ROUTES } from "../../constants/routes";
import useCatalogue from "../../hooks/useCatalogue";
import {
  addCatalogueItem,
  archiveCatalogueItem,
  updateCatalogueItem,
} from "../../mocks/catalogueStore";
import type {
  CatalogueItem,
  CatalogueItemFormData,
  CatalogueItemType,
  CatalogueStatus,
} from "../../types/catalogue";
import {
  formatDuration,
  getItemArchiveBlock,
  getItemDuration,
  getMostBooked,
  getPackageTotals,
  isPackage,
  isService,
  matchesCatalogueItem,
} from "../../utils/catalogueRules";
import { formatLKR } from "../../utils/formatters";

type TypeTab = "All" | CatalogueItemType;
type StatusFilter = "All" | CatalogueStatus;

type Dialog =
  | { kind: "add" }
  | { kind: "view" | "edit" | "archive"; item: CatalogueItem };

const PAGE_SIZE = 8;

const selectClass =
  "rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]";

/** Services and packages overview (A10.01) with the add, view, edit and archive dialogs. */
export default function ServicesPackages() {
  const catalogue = useCatalogue();
  const categories = catalogue.categories.filter((category) => !category.archived);
  const items = catalogue.items.filter((item) => !item.archived);
  const services = items.filter(isService);
  const packages = items.filter(isPackage);

  const [tab, setTab] = useState<TypeTab>("All");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const isPackageTab = tab === "Package";
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const categoryNameOf = (item: CatalogueItem) => categoryNames.get(item.categoryId) ?? "—";

  // Summary card values
  const activeCount = (list: CatalogueItem[]) =>
    list.filter((item) => item.status === "Active").length;
  const mostBooked = getMostBooked(
    isPackageTab ? packages : services,
    catalogue.bookingsThisMonth
  );

  const visibleItems = items.filter(
    (item) =>
      (tab === "All" || item.type === tab) &&
      (categoryFilter === "All" || item.categoryId === categoryFilter) &&
      (statusFilter === "All" || item.status === statusFilter) &&
      matchesCatalogueItem(item, categoryNameOf(item), search)
  );
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = visibleItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const closeDialog = () => setDialog(null);
  const editTarget = dialog?.kind === "edit" ? dialog.item : null;
  const archiveTarget = dialog?.kind === "archive" ? dialog.item : null;

  function handleSave(data: CatalogueItemFormData) {
    if (editTarget) updateCatalogueItem(editTarget.id, data);
    else addCatalogueItem(data);
    closeDialog();
  }

  function handleArchive() {
    if (archiveTarget) archiveCatalogueItem(archiveTarget.id);
    closeDialog();
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">
            {isPackageTab ? "Service Packages" : "Service Overview"}
          </h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Manage the services and packages you offer to customers
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.CATEGORIES}
            className="rounded-lg border border-[#d1d5db] bg-white px-5 py-3 text-sm font-semibold text-[#1e3a8a] hover:bg-slate-50"
          >
            Manage categories
          </Link>
          <button
            type="button"
            onClick={() => setDialog({ kind: "add" })}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
          >
            <Plus size={18} aria-hidden="true" />
            {isPackageTab ? "Add New Package" : "Add New Service"}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total Services"
          value={services.length}
          icon={<Wrench size={20} />}
          footer={
            <p className="text-xs font-medium text-[#6b7280]">{activeCount(services)} active</p>
          }
        />
        <StatCard
          label="Total Packages"
          value={packages.length}
          icon={<Package size={20} />}
          footer={
            <p className="text-xs font-medium text-[#6b7280]">{activeCount(packages)} active</p>
          }
        />
        <StatCard
          label={isPackageTab ? "Top Selling Package" : "Most Popular Service"}
          value={mostBooked?.item.name ?? "—"}
          icon={<TrendingUp size={20} className="text-[#15803d]" />}
          footer={
            mostBooked && (
              <p className="text-xs font-medium text-[#6b7280]">
                {mostBooked.count} bookings this month
              </p>
            )
          }
        />
      </div>

      <CatalogueTabs<TypeTab>
        tabs={[
          { value: "All", label: "All Items", count: items.length },
          { value: "Service", label: "Individual Services", count: services.length },
          { value: "Package", label: "Service Packages", count: packages.length },
        ]}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setCategoryFilter("All");
          setPage(1);
        }}
      />

      {/* Search and filters */}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by ID, name or category"
          className="min-w-56"
        />
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="All">Category: All</option>
          {categories
            .filter((category) => tab === "All" || category.type === tab)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="All">Status: All</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Services and packages table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm text-[#111827]">
          <thead className="text-[#6b7280]">
            <tr>
              <th scope="col" className="px-4 py-4 font-semibold">ID</th>
              <th scope="col" className="px-4 py-4 font-semibold">Name</th>
              <th scope="col" className="px-4 py-4 font-semibold">Category</th>
              <th scope="col" className="px-4 py-4 font-semibold">Duration</th>
              <th scope="col" className="px-4 py-4 font-semibold">Price</th>
              <th scope="col" className="px-4 py-4 font-semibold">Status</th>
              <th scope="col" className="px-4 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((item) => (
              <tr key={item.id} className="border-t border-slate-200">
                <td className="whitespace-nowrap px-4 py-3">{item.id}</td>
                <td className="px-4 py-3">
                  {item.name}
                  {isPackage(item) && (
                    <p className="mt-0.5 text-xs text-[#6b7280]">
                      {getPackageTotals(item.lines, services).serviceCount} services • valid{" "}
                      {item.validityDays} days
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    tone={item.type === "Service" ? "blue" : "purple"}
                    className="whitespace-nowrap"
                  >
                    {categoryNameOf(item)}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {formatDuration(getItemDuration(item, services))}
                </td>
                <td className="whitespace-nowrap px-4 py-3">{formatLKR(item.price)}</td>
                <td className="px-4 py-3">
                  <CatalogueStatusBadge status={item.status} />
                </td>
                <td className="px-4 py-3">
                  <RowActions
                    name={item.name}
                    onView={() => setDialog({ kind: "view", item })}
                    onEdit={() => setDialog({ kind: "edit", item })}
                    onArchive={() => setDialog({ kind: "archive", item })}
                    archiveBlockedReason={getItemArchiveBlock(item, items)}
                  />
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#6b7280]">
                  No services or packages found.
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

      {(dialog?.kind === "add" || editTarget) && (
        <ServiceForm
          item={editTarget}
          initialType={isPackageTab ? "Package" : "Service"}
          categories={categories}
          services={services}
          otherItems={items.filter((item) => item.id !== editTarget?.id)}
          onClose={closeDialog}
          onSave={handleSave}
        />
      )}

      {dialog?.kind === "view" && (
        <ViewServiceModal
          item={dialog.item}
          categoryName={categoryNameOf(dialog.item)}
          services={services}
          onClose={closeDialog}
          onEdit={() => setDialog({ kind: "edit", item: dialog.item })}
        />
      )}

      {archiveTarget && (
        <ConfirmDialog
          title={`Archive ${archiveTarget.type.toLowerCase()}?`}
          message={
            <>
              Archive <strong>{archiveTarget.name}</strong> ({archiveTarget.id})? It will be
              hidden from lists.
            </>
          }
          rule="It can be restored by an admin."
          confirmLabel="Archive"
          onCancel={closeDialog}
          onConfirm={handleArchive}
        />
      )}
    </div>
  );
}
