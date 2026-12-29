import { useState } from "react";
import { CircleCheck, Layers3, Package, Plus } from "lucide-react";
import CatalogueStatusBadge from "../../components/catalogue/CatalogueStatusBadge";
import CatalogueTabs from "../../components/catalogue/CatalogueTabs";
import CategoryFormModal from "../../components/catalogue/CategoryFormModal";
import RowActions from "../../components/catalogue/RowActions";
import ViewCategoryModal from "../../components/catalogue/ViewCategoryModal";
import Badge from "../../components/ui/Badge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import SearchInput from "../../components/ui/SearchInput";
import StatCard from "../../components/ui/StatCard";
import useCatalogue from "../../hooks/useCatalogue";
import { addCategory, archiveCategory, updateCategory } from "../../mocks/catalogueStore";
import type {
  CatalogueItemType,
  CatalogueStatus,
  Category,
  CategoryFormData,
} from "../../types/catalogue";
import {
  countItemsInCategory,
  getCategoryArchiveBlock,
  matchesCategory,
} from "../../utils/catalogueRules";
import { formatDate } from "../../utils/formatters";

type TypeTab = "All" | CatalogueItemType;
type StatusFilter = "All" | CatalogueStatus;

type Dialog =
  | { kind: "add" }
  | { kind: "view" | "edit" | "archive"; category: Category };

const PAGE_SIZE = 7;

/** Category overview (A06.01) with the add, view, edit and archive dialogs. */
export default function CategoryList() {
  const catalogue = useCatalogue();
  const categories = catalogue.categories.filter((category) => !category.archived);
  const items = catalogue.items.filter((item) => !item.archived);

  const [tab, setTab] = useState<TypeTab>("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const activeCount = categories.filter((category) => category.status === "Active").length;
  const countFor = (type: CatalogueItemType) =>
    categories.filter((category) => category.type === type).length;

  const visibleCategories = categories.filter(
    (category) =>
      (tab === "All" || category.type === tab) &&
      (statusFilter === "All" || category.status === statusFilter) &&
      matchesCategory(category, search)
  );
  const totalPages = Math.max(1, Math.ceil(visibleCategories.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageCategories = visibleCategories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const closeDialog = () => setDialog(null);
  const editTarget = dialog?.kind === "edit" ? dialog.category : null;
  const archiveTarget = dialog?.kind === "archive" ? dialog.category : null;

  function handleSave(data: CategoryFormData) {
    if (editTarget) updateCategory(editTarget.id, data);
    else addCategory(data);
    closeDialog();
  }

  function handleArchive() {
    if (archiveTarget) archiveCategory(archiveTarget.id);
    closeDialog();
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Category Overview</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Group services and packages so they are easy to find
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDialog({ kind: "add" })}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Category
        </button>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total Categories"
          value={categories.length}
          icon={<Layers3 size={20} />}
        />
        <StatCard
          label="Active Categories"
          value={activeCount}
          icon={<CircleCheck size={20} className="text-[#15803d]" />}
        />
        <StatCard
          label="Package Categories"
          value={countFor("Package")}
          icon={<Package size={20} />}
        />
      </div>

      <CatalogueTabs<TypeTab>
        tabs={[
          { value: "All", label: "All Categories", count: categories.length },
          { value: "Service", label: "Services", count: countFor("Service") },
          { value: "Package", label: "Packages", count: countFor("Package") },
        ]}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setPage(1);
        }}
      />

      {/* Search and filter */}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search categories by ID, name or description"
          className="min-w-56"
        />
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]"
        >
          <option value="All">Status: All</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Categories table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-300 bg-white">
        <table className="w-full min-w-[960px] text-left text-sm text-[#111827]">
          <thead className="text-[#6b7280]">
            <tr>
              <th scope="col" className="whitespace-nowrap px-4 py-4 font-semibold">Category ID</th>
              <th scope="col" className="px-4 py-4 font-semibold">Name</th>
              <th scope="col" className="px-4 py-4 font-semibold">Description</th>
              <th scope="col" className="px-4 py-4 font-semibold">Type</th>
              <th scope="col" className="px-4 py-4 font-semibold">Items</th>
              <th scope="col" className="px-4 py-4 font-semibold">Created</th>
              <th scope="col" className="px-4 py-4 font-semibold">Status</th>
              <th scope="col" className="px-4 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageCategories.map((category) => (
              <tr key={category.id} className="border-t border-slate-200">
                <td className="whitespace-nowrap px-4 py-3">{category.id}</td>
                <td className="whitespace-nowrap px-4 py-3">{category.name}</td>
                <td className="px-4 py-3 text-[#566174]">{category.description || "—"}</td>
                <td className="px-4 py-3">
                  <Badge tone={category.type === "Service" ? "blue" : "purple"}>
                    {category.type}
                  </Badge>
                </td>
                <td className="px-4 py-3">{countItemsInCategory(category.id, items)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {formatDate(category.audit.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <CatalogueStatusBadge status={category.status} />
                </td>
                <td className="px-4 py-3">
                  <RowActions
                    name={category.name}
                    onView={() => setDialog({ kind: "view", category })}
                    onEdit={() => setDialog({ kind: "edit", category })}
                    onArchive={() => setDialog({ kind: "archive", category })}
                    archiveBlockedReason={getCategoryArchiveBlock(category, items)}
                  />
                </td>
              </tr>
            ))}
            {pageCategories.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[#6b7280]">
                  No categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        pageSize={PAGE_SIZE}
        total={visibleCategories.length}
        onPageChange={setPage}
      />

      {(dialog?.kind === "add" || editTarget) && (
        <CategoryFormModal
          category={editTarget}
          otherCategories={categories.filter((category) => category.id !== editTarget?.id)}
          itemCount={editTarget ? countItemsInCategory(editTarget.id, items) : 0}
          onClose={closeDialog}
          onSave={handleSave}
        />
      )}

      {dialog?.kind === "view" && (
        <ViewCategoryModal
          category={dialog.category}
          itemCount={countItemsInCategory(dialog.category.id, items)}
          onClose={closeDialog}
          onEdit={() => setDialog({ kind: "edit", category: dialog.category })}
        />
      )}

      {archiveTarget && (
        <ConfirmDialog
          title="Archive category?"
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
