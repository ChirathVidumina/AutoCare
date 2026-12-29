import { Pencil } from "lucide-react";
import type { CatalogueItem, ServiceItem } from "../../types/catalogue";
import {
  formatDuration,
  getItemDuration,
  getPackageTotals,
  isPackage,
} from "../../utils/catalogueRules";
import { formatLKR } from "../../utils/formatters";
import AuditLine from "../ui/AuditLine";
import Modal from "../ui/Modal";
import CatalogueStatusBadge from "./CatalogueStatusBadge";
import DetailField from "./DetailField";
import { cancelButton, primaryButton, sectionTitle } from "./formStyles";

export interface ViewServiceModalProps {
  item: CatalogueItem;
  categoryName: string;
  services: ServiceItem[];
  onClose: () => void;
  onEdit: () => void;
}

/** Read-only details of a service or package (A10.08, A10.09). */
export default function ViewServiceModal({
  item,
  categoryName,
  services,
  onClose,
  onEdit,
}: ViewServiceModalProps) {
  const packageItem = isPackage(item) ? item : null;
  const totals = packageItem && getPackageTotals(packageItem.lines, services);

  return (
    <Modal
      title={item.name}
      subtitle={`${item.id} • ${categoryName}`}
      badge={<CatalogueStatusBadge status={item.status} />}
      size={packageItem ? "xl" : "lg"}
      onClose={onClose}
      footer={
        <>
          <AuditLine audit={item.audit} className="w-full sm:mr-auto sm:w-auto" />
          <button type="button" onClick={onClose} className={cancelButton}>
            Close
          </button>
          <button type="button" onClick={onEdit} className={primaryButton}>
            <Pencil size={18} aria-hidden="true" />
            Edit {item.type}
          </button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[176px_1fr]">
        <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-slate-50 text-xs text-[#6b7280]">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain" />
          ) : (
            "No photo"
          )}
        </div>

        <div>
          <dl className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            <DetailField label={packageItem ? "Package Price" : "Base Price"}>
              {formatLKR(item.price)}
            </DetailField>
            <DetailField label="Estimated Duration">
              {formatDuration(getItemDuration(item, services))}
            </DetailField>
            {item.type === "Service" ? (
              <DetailField label="Warranty">
                {item.warrantyMonths === 0
                  ? "No warranty"
                  : `${item.warrantyMonths} ${item.warrantyMonths === 1 ? "month" : "months"}`}
              </DetailField>
            ) : (
              <DetailField label="Valid For">{item.validityDays} days</DetailField>
            )}
            {totals && (
              <>
                <DetailField label="Services Value">{formatLKR(totals.value)}</DetailField>
                {totals.value > item.price && (
                  <DetailField label="Customer Saves">
                    <span className="text-[#15803d]">{formatLKR(totals.value - item.price)}</span>
                  </DetailField>
                )}
              </>
            )}
          </dl>
          <p className="mt-5 text-xs font-medium text-[#6b7280]">Description</p>
          <p className="mt-1 whitespace-pre-line text-sm text-[#111827]">
            {item.description || "No description added."}
          </p>
        </div>
      </div>

      {packageItem && totals && (
        <>
          <h3 className={`${sectionTitle} mt-6 border-t border-slate-200 pt-5`}>
            Included Services ({totals.serviceCount})
          </h3>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-300 bg-white">
            <table className="w-full min-w-[520px] text-left text-sm text-[#111827]">
              <thead className="text-[#6b7280]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Service</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Quantity</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Duration</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Value</th>
                </tr>
              </thead>
              <tbody>
                {packageItem.lines.map((line) => {
                  const service = services.find((s) => s.id === line.serviceId);
                  return (
                    <tr key={line.serviceId} className="border-t border-slate-200">
                      <td className="px-4 py-3">{service?.name ?? line.serviceId}</td>
                      <td className="px-4 py-3">{line.quantity}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {service ? formatDuration(service.duration * line.quantity) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {service ? formatLKR(service.price * line.quantity) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}
