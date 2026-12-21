import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import {
  getCustomerById,
  getVehiclesByCustomer,
} from "../../mocks/customersData";
import {
  getJobCardsByCustomer,
  getJobCardsByVehicle,
  getJobCardTotals,
} from "../../mocks/jobCardsData";
import type { Vehicle } from "../../types/operations";
import ContactDetailsCard from "../../components/customers/ContactDetailsCard";
import ProfileHeader from "../../components/customers/ProfileHeader";
import ProfileStats from "../../components/customers/ProfileStats";
import ServiceHistoryTable from "../../components/customers/ServiceHistoryTable";
import VehicleCard from "../../components/customers/VehicleCard";
import CustomerFormModal from "../../components/operations/CustomerFormModal";
import VehicleFormModal from "../../components/operations/VehicleFormModal";
import AuditLine from "../../components/ui/AuditLine";
import Modal from "../../components/ui/Modal";
import "../job-cards/jobCardPrint.css";

type VehicleModalState =
  | { mode: "add" }
  | { mode: "edit"; vehicle: Vehicle }
  | null;

export default function CustomerProfilePage() {
  const { id } = useParams();
  const [, setVersion] = useState(0);
  const [editingProfile, setEditingProfile] = useState(false);
  const [vehicleModal, setVehicleModal] = useState<VehicleModalState>(null);
  const [jobCardVehicle, setJobCardVehicle] = useState<Vehicle | "any" | null>(null);

  const customer = getCustomerById(id);

  if (!customer) {
    return (
      <div className="min-h-full bg-[#f5f7fb] p-8">
        <h1 className="text-xl font-semibold text-[#111827]">Customer not found</h1>
        <p className="mt-1 text-sm text-[#566174]">
          There is no customer with ID “{id}”.
        </p>
        <Link
          to="/customers"
          className="mt-4 inline-block text-sm font-medium text-[#1d4ed8] hover:underline"
        >
          ← Back to Customers
        </Link>
      </div>
    );
  }

  const vehicles = getVehiclesByCustomer(customer.id);
  const jobs = getJobCardsByCustomer(customer.id);

  const totalSpend = jobs
    .filter((j) => j.status === "Completed" || j.status === "Invoiced")
    .reduce((sum, j) => sum + getJobCardTotals(j).grandTotal, 0);

  const outstandingBalance = jobs
    .filter((j) => j.status === "Completed")
    .reduce((sum, j) => sum + getJobCardTotals(j).grandTotal, 0);

  const lastVisit = jobs[0]?.audit.createdAt ?? null;

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <ProfileHeader
        customer={customer}
        onEditProfile={() => setEditingProfile(true)}
        onNewJobCard={() => setJobCardVehicle("any")}
        onPrint={() => window.print()}
      />

      <ProfileStats
        totalSpend={totalSpend}
        totalVisits={jobs.length}
        lastVisit={lastVisit}
        outstandingBalance={outstandingBalance}
      />

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <ContactDetailsCard customer={customer} />
        </div>

        <div className="space-y-6 xl:col-span-2">
          {/* Vehicles Section */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-[#111827]">
                Vehicles ({vehicles.length})
              </h2>
              <button
                type="button"
                onClick={() => setVehicleModal({ mode: "add" })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1e3a8a] hover:bg-slate-50 print:hidden"
              >
                <Plus size={14} aria-hidden="true" />
                Add Vehicle
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              {vehicles.map((vehicle) => {
                const vehicleJobs = getJobCardsByVehicle(vehicle.id);
                const lastServiceDate = vehicleJobs[0]?.audit.createdAt ?? null;
                return (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    lastServiceDate={lastServiceDate}
                    onNewJobCard={(v) => setJobCardVehicle(v)}
                    onEdit={(v) => setVehicleModal({ mode: "edit", vehicle: v })}
                  />
                );
              })}

              {vehicles.length === 0 && (
                <p className="text-sm text-[#566174]">No vehicles registered yet.</p>
              )}
            </div>
          </section>

          <ServiceHistoryTable jobs={jobs} />
        </div>
      </div>

      <AuditLine audit={customer.audit} className="mt-6" />

      {editingProfile && (
        <CustomerFormModal
          key={customer.id}
          mode="edit"
          customer={customer}
          onClose={() => setEditingProfile(false)}
          onSaved={() => {
            setEditingProfile(false);
            setVersion((v) => v + 1);
          }}
        />
      )}

      {vehicleModal && (
        <VehicleFormModal
          key={vehicleModal.mode === "edit" ? vehicleModal.vehicle.id : "add-vehicle"}
          mode={vehicleModal.mode}
          customer={customer}
          vehicle={vehicleModal.mode === "edit" ? vehicleModal.vehicle : undefined}
          onClose={() => setVehicleModal(null)}
          onSaved={() => {
            setVehicleModal(null);
            setVersion((v) => v + 1);
          }}
        />
      )}

      {/* Temporary placeholder until CreateJobCardModal is rebuilt in Step 9 */}
      {jobCardVehicle !== null && (
        <Modal
          title="Create Job Card"
          size="sm"
          onClose={() => setJobCardVehicle(null)}
          footer={
            <button
              type="button"
              onClick={() => setJobCardVehicle(null)}
              className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
            >
              Close
            </button>
          }
        >
          <p className="text-sm text-[#566174]">
            Pre-filled Create Job Card (customer {customer.id}
            {jobCardVehicle !== "any" ? `, vehicle ${jobCardVehicle.plateNo}` : ""}) will be
            connected here in Step 9.
          </p>
        </Modal>
      )}
    </div>
  );
}