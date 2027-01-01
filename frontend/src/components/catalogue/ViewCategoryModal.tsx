import { Pencil } from "lucide-react";
import type { Category } from "../../types/catalogue";
import AuditLine from "../ui/AuditLine";
import Modal from "../ui/Modal";
import CatalogueStatusBadge from "./CatalogueStatusBadge";
import DetailField from "./DetailField";
import { cancelButton, primaryButton } from "./formStyles";

export interface ViewCategoryModalProps {
  category: Category;
  itemCount: number;
  onClose: () => void;
  onEdit: () => void;
}

/** Read-only category details (A06.04). */
export default function ViewCategoryModal({
  category,
  itemCount,
  onClose,
  onEdit,
}: ViewCategoryModalProps) {
  const typeLabel = category.type === "Service" ? "Services" : "Packages";

  return (
    <Modal
      title={category.name}
      subtitle={category.id}
      badge={<CatalogueStatusBadge status={category.status} />}
      size="md"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={cancelButton}>
            Close
          </button>
          <button type="button" onClick={onEdit} className={primaryButton}>
            <Pencil size={18} aria-hidden="true" />
            Edit Category
          </button>
        </>
      }
    >
      <dl className="grid gap-5 sm:grid-cols-2">
        <DetailField label="Category Type">{typeLabel}</DetailField>
        <DetailField label={`${typeLabel} in this category`}>{itemCount}</DetailField>
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium text-[#6b7280]">Description</dt>
          <dd className="mt-1 text-sm text-[#111827]">
            {category.description || "No description added."}
          </dd>
        </div>
      </dl>
      <AuditLine audit={category.audit} className="mt-6 border-t border-slate-200 pt-4" />
    </Modal>
  );
}
