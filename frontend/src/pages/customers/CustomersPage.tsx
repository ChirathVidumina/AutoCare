import { useReducer, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { CUSTOMERS_PAGE_SIZE } from "../../constants/operations";
import {
  archiveCustomer,
  canArchiveCustomer,
  customers,
  getVehiclesByCustomer,
} from "../../mocks/customersData";
import { getJobCardsByCustomer } from "../../mocks/jobCardsData";
import type { Customer, CustomerType, Vehicle } from "../../types/operations";
import { formatDate, formatPhone, fullName } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../../components/ui/Badge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import StatCard from "../../components/ui/StatCard";
import CustomerFormModal from "../../components/operations/CustomerFormModal";
import CreateJobCardModal from "../../components/operations/CreateJobCardModal";

type TypeFilter = "All" | CustomerType;
type SortOption = "lastVisit" | "name" | "newest";

interface FilterState {
  search: string;
  type: TypeFilter;
  sort: SortOption;
  page: number;
}

type FilterAction =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_TYPE"; payload: TypeFilter }
  | { type: "SET_SORT"; payload: SortOption }
  | { type: "SET_PAGE"; payload: number };

const initialFilters: FilterState = {
  search: "",
  type: "All",
  sort: "lastVisit",
  page: 1,
};

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, page: 1 };
    case "SET_TYPE":
      return { ...state, type: action.payload, page: 1 };
    case "SET_SORT":
      return { ...state, sort: action.payload, page: 1 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
  }
}

export default function CustomersPage() {
  const [filters, dispatch] = useReducer(filterReducer, initialFilters);
  const [, setVersion] = useState(0);
  const [archiveTarget, setArchiveTarget] = useState<Customer | null>(null);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [editTarget, setEditTarget] = useState<Customer | null>(null);
  const [notice, setNotice] = useState<{ text: string; customerId?: string } | null>(null);

  const visibleCustomers = customers.filter((c) => !c.archived);

  // Summary counts
  const now = new Date();
  const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const totalCount = visibleCustomers.length;
  const registeredCount = visibleCustomers.filter((c) => c.type === "Registered").length;
  const walkInCount = visibleCustomers.filter((c) => c.type === "Walk-in").length;
  const newThisMonth = visibleCustomers.filter((c) =>
    c.audit.createdAt.startsWith(thisMonthPrefix)
  ).length;

  // Enrich rows with vehicles and last visit date
  const rows = visibleCustomers.map((customer) => {
    const customerVehicles = getVehiclesByCustomer(customer.id);
    const customerJobs = getJobCardsByCustomer(customer.id);
    const lastVisit = customerJobs[0]?.audit.createdAt ?? null;
    return { customer, vehicles: customerVehicles, lastVisit };
  });

  // Search and type filter
  const query = filters.search.trim().toLowerCase();
  const compactQuery = query.replace(/\s+/g, "");

  const filtered = rows.filter(({ customer, vehicles }) => {
    if (filters.type !== "All" && customer.type !== filters.type) return false;
    if (!query) return true;

    const name = fullName(customer.firstName, customer.lastName).toLowerCase();
    const matchesName = name.includes(query);
    const matchesId = customer.id.toLowerCase().includes(query);
    const matchesPhone = customer.phone.replace(/\s+/g, "").toLowerCase().includes(compactQuery);
    const matchesPlate = vehicles.some((v) =>
      v.plateNo.replace(/\s+/g, "").toLowerCase().includes(compactQuery)
    );

    return matchesName || matchesId || matchesPhone || matchesPlate;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === "name") {
      return fullName(a.customer.firstName, a.customer.lastName).localeCompare(
        fullName(b.customer.firstName, b.customer.lastName)
      );
    }
    if (filters.sort === "newest") {
      return b.customer.audit.createdAt.localeCompare(a.customer.audit.createdAt);
    }
    return (b.lastVisit ?? "").localeCompare(a.lastVisit ?? "");
  });

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / CUSTOMERS_PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const startIndex = (currentPage - 1) * CUSTOMERS_PAGE_SIZE;
  const pageRows = sorted.slice(startIndex, startIndex + CUSTOMERS_PAGE_SIZE);

  const canArchiveTarget = archiveTarget ? canArchiveCustomer(archiveTarget.id) : false;

  const handleConfirmArchive = () => {
    if (!archiveTarget || !canArchiveTarget) return;
    archiveCustomer(archiveTarget.id);
    setArchiveTarget(null);
    setVersion((v) => v + 1);
  };

  const handleCustomerSaved = (customer: Customer, savedVehicles: Vehicle[]) => {
    setAddingCustomer(false);
    setVersion((v) => v + 1);
    setNotice({
      text: `${fullName(customer.firstName, customer.lastName)} (${customer.id}) added with ${
        savedVehicles.length
      } ${savedVehicles.length === 1 ? "vehicle" : "vehicles"}.`,
      customerId: customer.id,
    });
  };

  const handleCustomerUpdated = (customer: Customer) => {
    setEditTarget(null);
    setVersion((v) => v + 1);
    setNotice({
      text: `${fullName(customer.firstName, customer.lastName)} (${customer.id}) details updated.`,
      customerId: customer.id,
    });
  };

  const handleSavedCreateJob = (customer: Customer, vehicle: Vehicle) => {
    setAddingCustomer(false);
    setVersion((v) => v + 1);
    setNewJobPrefill({ customerId: customer.id, vehicleId: vehicle.id });
  };

const [newJobPrefill, setNewJobPrefill] = useState<{
    customerId: string;
    vehicleId: string;
  } | null>(null);

  

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Customer Overview</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Manage customer relationships and view service history
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddingCustomer(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#172e6e]"
        >
          <Plus size={18} aria-hidden="true" />
          Add New Customer
        </button>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Customers"
          value={totalCount.toLocaleString()}
          icon={<Users size={20} />}
        />
        <StatCard
          label="Registered"
          value={registeredCount.toLocaleString()}
          trend="+5% this month"
          icon={<UserCheck size={20} />}
        />
        <StatCard
          label="Walk-in"
          value={walkInCount.toLocaleString()}
          trend="+15% this month"
          icon={<User size={20} />}
        />
        <StatCard
          label="New This Month"
          value={newThisMonth.toLocaleString()}
          icon={<UserPlus size={20} />}
        />
      </div>

      {notice && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>{notice.text}</span>
          {notice.customerId && (
            <Link
              to={`/customers/${notice.customerId}`}
              className="font-semibold text-[#1d4ed8] underline"
            >
              Open profile
            </Link>
          )}
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-auto text-xs font-medium text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[260px] flex-1">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => dispatch({ type: "SET_SEARCH", payload: e.target.value })}
            placeholder="Search by name, phone, customer ID or vehicle plate"
            aria-label="Search customers"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          aria-label="Filter by customer type"
          value={filters.type}
          onChange={(e) => dispatch({ type: "SET_TYPE", payload: e.target.value as TypeFilter })}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]"
        >
          <option value="All">Customer type: All</option>
          <option value="Registered">Registered</option>
          <option value="Walk-in">Walk-in</option>
        </select>

        <select
          aria-label="Sort customers"
          value={filters.sort}
          onChange={(e) => dispatch({ type: "SET_SORT", payload: e.target.value as SortOption })}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1e3a8a]"
        >
          <option value="lastVisit">Sort: Last visit (newest)</option>
          <option value="name">Sort: Name A–Z</option>
          <option value="newest">Sort: Newest added</option>
        </select>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#566174]">
            <tr>
              <th className="px-4 py-3.5">Customer ID</th>
              <th className="px-4 py-3.5">Customer Name</th>
              <th className="px-4 py-3.5">Phone</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Vehicles</th>
              <th className="px-4 py-3.5">Last Visit</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[#111827]">
            {pageRows.map(({ customer, vehicles, lastVisit }) => {
              const name = fullName(customer.firstName, customer.lastName);
              const vehicleCountLabel = `${vehicles.length} ${
                vehicles.length === 1 ? "vehicle" : "vehicles"
              }`;

              return (
                <tr key={customer.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-medium text-[#566174]">{customer.id}</td>
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/customers/${customer.id}`}
                      className="font-medium text-[#111827] hover:text-[#1d4ed8] hover:underline"
                    >
                      {name}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-[#566174]">{formatPhone(customer.phone)}</td>
                  <td className="px-4 py-3.5">
                    <Badge tone={badgeToneFor(customer.type)} dot>
                      {customer.type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-[#566174]">{vehicleCountLabel}</td>
                  <td className="px-4 py-3.5 text-[#566174]">
                    {lastVisit ? formatDate(lastVisit) : "No visits yet"}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        to={`/customers/${customer.id}`}
                        aria-label={`View ${name}`}
                        title="View profile"
                        className="text-slate-500 transition-colors hover:text-[#1d4ed8]"
                      >
                        <Eye size={17} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditTarget(customer)}
                        aria-label={`Edit ${name}`}
                        title="Edit customer"
                        className="text-slate-500 transition-colors hover:text-[#1e3a8a]"
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(customer)}
                        aria-label={`Archive ${name}`}
                        title="Archive customer"
                        className="text-slate-500 transition-colors hover:text-red-600"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {pageRows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#566174]">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={currentPage}
        pageSize={CUSTOMERS_PAGE_SIZE}
        total={sorted.length}
        onPageChange={(nextPage) => dispatch({ type: "SET_PAGE", payload: nextPage })}
      />

      {/* Archive Customer Dialog (A05.01a) */}
      {archiveTarget && (
        <ConfirmDialog
          title="Archive customer?"
          message={
            <p>
              <strong>
                {fullName(archiveTarget.firstName, archiveTarget.lastName)} ({archiveTarget.id})
              </strong>{" "}
              will be hidden from customer lists. An admin can restore them later.
            </p>
          }
          rule="Customers with open job cards or unpaid invoices can't be archived."
          ruleTone={canArchiveTarget ? "muted" : "danger"}
          cancelLabel="Cancel"
          confirmLabel="Archive"
          confirmDisabled={!canArchiveTarget}
          onCancel={() => setArchiveTarget(null)}
          onConfirm={handleConfirmArchive}
        />
      )}

      {/* Add Walk-in Customer Modal (A05.02 / A05.02a) */}
      {addingCustomer && (
        <CustomerFormModal
          mode="add"
          onClose={() => setAddingCustomer(false)}
          onSaved={handleCustomerSaved}
          onSavedCreateJob={handleSavedCreateJob}
        />
      )}

      {/* Edit Customer Modal (A05.03 / A05.03a) */}
      {editTarget && (
        <CustomerFormModal
          key={editTarget.id}
          mode="edit"
          customer={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={handleCustomerUpdated}
        />
      )}
{newJobPrefill && (
        <CreateJobCardModal
          initialCustomerId={newJobPrefill.customerId}
          initialVehicleId={newJobPrefill.vehicleId}
          onClose={() => setNewJobPrefill(null)}
        />
      )}

    </div>
  );
}