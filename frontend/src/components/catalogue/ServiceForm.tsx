import { useId, useState, type FormEvent } from "react";
import { Pencil, Save } from "lucide-react";
import type {
  CatalogueItem,
  CatalogueItemFormData,
  CatalogueItemType,
  CatalogueStatus,
  Category,
  PackageLine,
  ServiceItem,
} from "../../types/catalogue";
import { getPackageTotals } from "../../utils/catalogueRules";
import { formatLKR } from "../../utils/formatters";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";
import SegmentedControl from "../ui/SegmentedControl";
import PackageBuilder from "./PackageBuilder";
import ServiceImageField from "./ServiceImageField";
import { cancelButton, inputClass, primaryButton, sectionTitle } from "./formStyles";

export interface ServiceFormProps {
  item: CatalogueItem | null; // null when adding
  initialType: CatalogueItemType;
  categories: Category[];
  services: ServiceItem[];
  /** The other services and packages; a name can only be used once per type. */
  otherItems: CatalogueItem[];
  onClose: () => void;
  onSave: (data: CatalogueItemFormData) => void;
}

type FormErrors = Partial<
  Record<"name" | "category" | "price" | "duration" | "warranty" | "validity" | "lines", string>
>;

const isWholeNumber = (text: string, min: number) =>
  text.trim() !== "" && Number.isInteger(Number(text)) && Number(text) >= min;

/** Add and edit form for a service or a package (A10.02 - A10.07). */
export default function ServiceForm({
  item,
  initialType,
  categories,
  services,
  otherItems,
  onClose,
  onSave,
}: ServiceFormProps) {
  const formId = useId();
  const fieldId = (field: string) => `${formId}-${field}`;

  // Form fields state. Numeric inputs kept as strings for input handling.
  const [type, setType] = useState<CatalogueItemType>(item?.type ?? initialType);
  const [name, setName] = useState(item?.name ?? "");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [status, setStatus] = useState<CatalogueStatus>(item?.status ?? "Active");
  const [imageUrl, setImageUrl] = useState(item?.imageUrl);
  const [duration, setDuration] = useState(
    item?.type === "Service" ? String(item.duration) : ""
  );
  const [warranty, setWarranty] = useState(
    item?.type === "Service" ? String(item.warrantyMonths) : "0"
  );
  const [validity, setValidity] = useState(
    item?.type === "Package" ? String(item.validityDays) : "365"
  );
  const [lines, setLines] = useState<PackageLine[]>(
    item?.type === "Package" ? item.lines : []
  );
  const [submitted, setSubmitted] = useState(false);

  const isPackageForm = type === "Package";
  const label = isPackageForm ? "Package" : "Service";
  const saving = getPackageTotals(lines, services).value - Number(price);

  // Inactive categories are hidden, except the one the item already uses
  const categoryOptions = categories.filter(
    (category) =>
      category.type === type && (category.status === "Active" || category.id === item?.categoryId)
  );

  function changeType(next: CatalogueItemType) {
    setType(next);
    setCategoryId("");
    setSubmitted(false);
  }

  function validate(): FormErrors {
    const found: FormErrors = {};
    const trimmed = name.trim().toLowerCase();
    const priceNumber = Number(price);

    if (!trimmed) found.name = `${label} name is required.`;
    else if (
      otherItems.some((other) => other.type === type && other.name.toLowerCase() === trimmed)
    )
      found.name = `Another ${label.toLowerCase()} already uses this name.`;
    if (!categoryId) found.category = "Choose a category.";
    if (price.trim() === "" || !Number.isFinite(priceNumber) || priceNumber < 0)
      found.price = "Enter a valid price.";
    else if (isPackageForm && priceNumber === 0)
      found.price = "Package price must be more than 0.";

    if (isPackageForm) {
      if (!isWholeNumber(validity, 1)) found.validity = "Enter a whole number (1 or more).";
      if (lines.length === 0) found.lines = "Add at least one service to the package.";
    } else {
      if (!isWholeNumber(duration, 1)) found.duration = "Enter the minutes as a whole number.";
      if (!isWholeNumber(warranty, 0)) found.warranty = "Enter a whole number (0 or more).";
    }
    return found;
  }

  // Errors show after the first save attempt and clear as each field is fixed
  const errors = submitted ? validate() : {};

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(validate()).length > 0) return;

    const shared = {
      name: name.trim(),
      categoryId,
      description: description.trim(),
      price: Number(price),
      status,
      imageUrl,
    };
    onSave(
      isPackageForm
        ? { ...shared, type: "Package", validityDays: Number(validity), lines }
        : {
            ...shared,
            type: "Service",
            duration: Number(duration),
            warrantyMonths: Number(warranty),
          }
    );
  }

  return (
    <Modal
      title={item ? `Edit ${label}` : `Add New ${label}`}
      subtitle={
        item
          ? `${item.id} • You can edit details to update`
          : isPackageForm
            ? "Combine services into one bundle for your customers"
            : "Fill below details to add a service"
      }
      size="xl"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={cancelButton}>
            Cancel
          </button>
          <button type="submit" form={formId} className={primaryButton}>
            {item ? (
              <Pencil size={18} aria-hidden="true" />
            ) : (
              <Save size={18} aria-hidden="true" />
            )}
            {item ? "Save Changes" : `Add ${label}`}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate>
        {!item && (
          <SegmentedControl<CatalogueItemType>
            options={[
              { value: "Service", label: "Single Service" },
              { value: "Package", label: "Service Package" },
            ]}
            value={type}
            onChange={changeType}
            ariaLabel="What to add"
            className="mb-6 sm:max-w-sm"
          />
        )}

        <h3 className={sectionTitle}>{label} Details</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-[176px_1fr]">
          <ServiceImageField imageUrl={imageUrl} onChange={setImageUrl} />

          <div className="grid content-start gap-5 sm:grid-cols-2">
            <FormField
              label={`${label} Name`}
              htmlFor={fieldId("name")}
              required
              error={errors.name}
            >
              <input
                id={fieldId("name")}
                className={inputClass(Boolean(errors.name))}
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                placeholder={isPackageForm ? "e.g. Annual Care Pack" : "e.g. Wheel Alignment"}
              />
            </FormField>

            <FormField
              label="Category"
              htmlFor={fieldId("category")}
              required
              error={errors.category}
            >
              <select
                id={fieldId("category")}
                className={inputClass(Boolean(errors.category))}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select category</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Description"
              htmlFor={fieldId("description")}
              className="sm:col-span-2"
            >
              <textarea
                id={fieldId("description")}
                rows={2}
                className={`${inputClass()} resize-none`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional"
              />
            </FormField>
          </div>
        </div>

        {isPackageForm && (
          <>
            <h3 className={`${sectionTitle} mt-6 border-t border-slate-200 pt-5`}>
              Included Services
            </h3>
            <div className="mt-4">
              <PackageBuilder
                services={services}
                lines={lines}
                onChange={setLines}
                error={errors.lines}
              />
            </div>
          </>
        )}

        <h3 className={`${sectionTitle} mt-6 border-t border-slate-200 pt-5`}>
          {isPackageForm ? "Price & Validity" : "Price & Duration"}
        </h3>
        <div className="mt-4 grid gap-x-12 gap-y-5 sm:grid-cols-2">
          <FormField
            label={isPackageForm ? "Package Price (LKR)" : "Base Price (LKR)"}
            htmlFor={fieldId("price")}
            required
            error={errors.price}
            helper={
              isPackageForm && Number(price) > 0 && saving > 0
                ? `Customer saves ${formatLKR(saving)}`
                : undefined
            }
          >
            <input
              id={fieldId("price")}
              type="number"
              min="0"
              step="0.01"
              className={inputClass(Boolean(errors.price))}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </FormField>

          {isPackageForm ? (
            <FormField
              label="Valid For (days)"
              htmlFor={fieldId("validity")}
              required
              error={errors.validity}
            >
              <input
                id={fieldId("validity")}
                type="number"
                min="1"
                step="1"
                className={inputClass(Boolean(errors.validity))}
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
              />
            </FormField>
          ) : (
            <>
              <FormField
                label="Estimated Duration (minutes)"
                htmlFor={fieldId("duration")}
                required
                error={errors.duration}
              >
                <input
                  id={fieldId("duration")}
                  type="number"
                  min="1"
                  step="1"
                  className={inputClass(Boolean(errors.duration))}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 45"
                />
              </FormField>
              <FormField
                label="Warranty (months)"
                htmlFor={fieldId("warranty")}
                error={errors.warranty}
              >
                <input
                  id={fieldId("warranty")}
                  type="number"
                  min="0"
                  step="1"
                  className={inputClass(Boolean(errors.warranty))}
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                />
              </FormField>
            </>
          )}

          <FormField label="Status">
            <SegmentedControl<CatalogueStatus>
              options={["Active", "Inactive"]}
              value={status}
              onChange={setStatus}
              ariaLabel={`${label} status`}
            />
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
