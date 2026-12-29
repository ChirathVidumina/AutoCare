import { useId, useState, type FormEvent } from "react";
import { Pencil, Save } from "lucide-react";
import type {
  CatalogueItemType,
  CatalogueStatus,
  Category,
  CategoryFormData,
} from "../../types/catalogue";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";
import SegmentedControl from "../ui/SegmentedControl";
import { cancelButton, inputClass, primaryButton } from "./formStyles";

export interface CategoryFormModalProps {
  category: Category | null; // null when adding
  /** The other categories; a name can only be used once per type. */
  otherCategories: Category[];
  /** Services or packages in this category; the type is locked while there are any. */
  itemCount: number;
  onClose: () => void;
  onSave: (data: CategoryFormData) => void;
}

/** Add and edit form for a category (A06.02, A06.03). */
export default function CategoryFormModal({
  category,
  otherCategories,
  itemCount,
  onClose,
  onSave,
}: CategoryFormModalProps) {
  const formId = useId();
  const fieldId = (field: string) => `${formId}-${field}`;

  const [name, setName] = useState(category?.name ?? "");
  const [type, setType] = useState<CatalogueItemType>(category?.type ?? "Service");
  const [description, setDescription] = useState(category?.description ?? "");
  const [status, setStatus] = useState<CatalogueStatus>(category?.status ?? "Active");
  const [nameError, setNameError] = useState<string>();

  const typeLocked = itemCount > 0;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Category name is required.");
      return;
    }
    const isDuplicate = otherCategories.some(
      (other) => other.type === type && other.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (isDuplicate) {
      setNameError(`Another ${type.toLowerCase()} category already uses this name.`);
      return;
    }

    onSave({ name: trimmed, type, description: description.trim(), status });
  }

  return (
    <Modal
      title={category ? "Edit Category" : "Add New Category"}
      subtitle={
        category
          ? `${category.id} • You can edit details to update`
          : "Fill below details to add a category"
      }
      size="md"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={cancelButton}>
            Cancel
          </button>
          <button type="submit" form={formId} className={primaryButton}>
            {category ? (
              <Pencil size={18} aria-hidden="true" />
            ) : (
              <Save size={18} aria-hidden="true" />
            )}
            {category ? "Save Changes" : "Add Category"}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="Category Name" htmlFor={fieldId("name")} required error={nameError}>
          <input
            id={fieldId("name")}
            className={inputClass(Boolean(nameError))}
            value={name}
            maxLength={60}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(undefined);
            }}
            placeholder="e.g. Tyres & Alignment"
          />
        </FormField>

        <FormField
          label="Category Type"
          htmlFor={fieldId("type")}
          helper={
            typeLocked
              ? "The type can't change while the category has services or packages."
              : undefined
          }
        >
          <select
            id={fieldId("type")}
            className={inputClass()}
            value={type}
            onChange={(e) => {
              setType(e.target.value as CatalogueItemType);
              setNameError(undefined);
            }}
            disabled={typeLocked}
          >
            <option value="Service">Services</option>
            <option value="Package">Packages</option>
          </select>
        </FormField>

        <FormField label="Description" htmlFor={fieldId("description")}>
          <textarea
            id={fieldId("description")}
            rows={3}
            className={`${inputClass()} resize-none`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional"
          />
        </FormField>

        <FormField label="Status">
          <SegmentedControl<CatalogueStatus>
            options={["Active", "Inactive"]}
            value={status}
            onChange={setStatus}
            ariaLabel="Category status"
          />
        </FormField>
      </form>
    </Modal>
  );
}
