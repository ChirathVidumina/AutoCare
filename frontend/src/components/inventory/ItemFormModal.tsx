import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { Archive, Barcode, ImagePlus, Pencil, Save, TriangleAlert } from "lucide-react";
import { ITEM_CATEGORIES } from "../../mocks/inventoryMockData";
import type { InventoryItem, ItemFormData } from "../../types/inventory";
import AuditLine from "../ui/AuditLine";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";

export type ModalMode = "add" | "edit" | "view";

// Modal component props
type ItemFormModalProps = {
  mode: ModalMode;
  item: InventoryItem | null; // null in add mode
  /** Part numbers of the other items; a part number can only be used once. */
  usedPartNumbers: string[];
  onClose: () => void;
  onSave: (data: ItemFormData) => void;
  onArchive: (item: InventoryItem) => void;
};

type FormErrors = Partial<
  Record<
    "name" | "partNumber" | "price" | "quantity" | "lowStockAlert" | "qrCode" | "image",
    string
  >
>;

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const titles: Record<ModalMode, { title: string; subtitle: string }> = {
  add: {
    title: "Add New Inventory Item",
    subtitle: "Fill below details to add items to your system",
  },
  edit: {
    title: "Edit Inventory Item",
    subtitle: "You can edit details to update",
  },
  view: { title: "View Inventory Item", subtitle: "Item details" },
};

const sectionTitle = "text-base font-semibold text-[#5d70ab]";

function inputClass(hasError?: boolean) {
  return `w-full rounded-lg border bg-[#edeff6] px-4 py-3 text-sm text-[#111827] outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#edeff6] disabled:text-slate-600 ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#d6dbea] focus:border-[#1e3a8a] focus:ring-blue-100"
  }`;
}

/** Add, edit and view form for an inventory item (A07.02 - A07.04). */
export default function ItemFormModal({
  mode,
  item,
  usedPartNumbers,
  onClose,
  onSave,
  onArchive,
}: ItemFormModalProps) {
  const isView = mode === "view";
  const formId = useId();
  const fieldId = (name: string) => `${formId}-${name}`;

  // Form fields state. Numeric inputs kept as strings for input handling.
  const [name, setName] = useState(item?.name ?? "");
  const [partNumber, setPartNumber] = useState(item?.partNumber ?? "");
  const [category, setCategory] = useState<string>(item?.category ?? "Consumables");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [quantity, setQuantity] = useState(item ? String(item.quantity) : "0");
  const [lowStockAlert, setLowStockAlert] = useState(
    item ? String(item.lowStockAlert) : "5"
  );
  const [qrCode, setQrCode] = useState(item?.qrCode ?? "");
  const [imageUrl, setImageUrl] = useState(item?.imageUrl);
  const [allowBackOrder, setAllowBackOrder] = useState(
    item?.allowBackOrder ?? false
  );
  const [errors, setErrors] = useState<FormErrors>({});

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Choose an image file." }));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, image: "Photo must be 2 MB or smaller." }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result));
      setErrors((prev) => ({ ...prev, image: undefined }));
    };
    reader.onerror = () =>
      setErrors((prev) => ({ ...prev, image: "Could not read this photo." }));
    reader.readAsDataURL(file);
  }

  function handleGenerateQr() {
    const part = partNumber.trim();
    if (!part) {
      setErrors((prev) => ({ ...prev, qrCode: "Enter the part number first." }));
      return;
    }
    setQrCode(`QR-${part.toUpperCase()}`);
    setErrors((prev) => ({ ...prev, qrCode: undefined }));
  }

  function validate(): FormErrors {
    const found: FormErrors = {};
    const part = partNumber.trim().toUpperCase();
    const quantityNumber = Number(quantity);
    const alertNumber = Number(lowStockAlert);

    if (!name.trim()) found.name = "Item name is required.";
    if (!part) found.partNumber = "Part number is required.";
    else if (usedPartNumbers.some((used) => used.toUpperCase() === part))
      found.partNumber = "Another item already uses this part number.";
    if (price.trim() === "" || !Number.isFinite(Number(price)) || Number(price) < 0)
      found.price = "Enter a valid selling price.";
    if (quantity.trim() === "" || !Number.isInteger(quantityNumber))
      found.quantity = "Enter a whole number.";
    else if (quantityNumber < 0 && !allowBackOrder)
      found.quantity = "Quantity can't be below 0 unless back orders are allowed.";
    if (lowStockAlert.trim() === "" || !Number.isInteger(alertNumber) || alertNumber < 0)
      found.lowStockAlert = "Enter a whole number (0 or more).";

    return found;
  }

  // Form submission handler: validates fields and calls onSave
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isView) return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSave({
      name: name.trim(),
      partNumber: partNumber.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      quantity: Number(quantity),
      lowStockAlert: Number(lowStockAlert),
      allowBackOrder,
      qrCode: qrCode.trim() || undefined,
      imageUrl,
    });
  }

  const primaryButton =
    "inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-bold text-white hover:bg-[#172e6e]";

  return (
    <Modal
      title={titles[mode].title}
      subtitle={titles[mode].subtitle}
      size="xl"
      onClose={onClose}
      footer={
        <>
          {isView && item?.audit && (
            <AuditLine audit={item.audit} className="w-full sm:mr-auto sm:w-auto" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-[5px] bg-[#facc15] px-8 py-3 text-sm font-bold text-white hover:bg-yellow-500"
          >
            Cancel
          </button>
          {isView && item ? (
            <button type="button" onClick={() => onArchive(item)} className={primaryButton}>
              <Archive size={18} aria-hidden="true" />
              Archive
            </button>
          ) : (
            <button type="submit" form={formId} className={primaryButton}>
              {mode === "add" ? (
                <Save size={18} aria-hidden="true" />
              ) : (
                <Pencil size={18} aria-hidden="true" />
              )}
              {mode === "add" ? "Add Item" : "Edit Item"}
            </button>
          )}
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate>
        {item && (
          <div className="mb-5">
            <p className="text-xl font-bold text-[#111827]">{item.name}</p>
            <p className="mt-0.5 text-xs font-medium text-[#6b7280]">
              SKU: {item.partNumber} • Category: {item.category}
            </p>
          </div>
        )}

        {/* Item Identity */}
        <h3 className={sectionTitle}>Item Identity</h3>
        <div className="mt-4 grid gap-6 md:grid-cols-[176px_1fr]">
          <div>
            {isView ? (
              <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-slate-50 text-xs text-[#6b7280]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={item?.name ?? ""}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  "No photo"
                )}
              </div>
            ) : (
              <label className="relative flex h-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 text-[#6b7280] focus-within:border-[#1e3a8a] hover:border-[#1e3a8a]">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt=""
                    className="absolute inset-0 h-full w-full object-contain opacity-30"
                  />
                )}
                <ImagePlus size={28} aria-hidden="true" className="relative" />
                <span className="relative text-xs font-semibold">
                  {imageUrl ? "Upload New Photo" : "Upload Photos"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            )}
            {errors.image && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errors.image}
              </p>
            )}
          </div>

          <div className="grid content-start gap-5 sm:grid-cols-2">
            <FormField label="Item Name" htmlFor={fieldId("name")} error={errors.name}>
              <input
                id={fieldId("name")}
                className={inputClass(Boolean(errors.name))}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Brake Pad"
                disabled={isView}
              />
            </FormField>

            <FormField
              label="Part Number"
              htmlFor={fieldId("part")}
              error={errors.partNumber}
            >
              <input
                id={fieldId("part")}
                className={inputClass(Boolean(errors.partNumber))}
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="e.g. RAD-AL-210"
                disabled={isView}
              />
            </FormField>

            <FormField label="Category" htmlFor={fieldId("category")}>
              <select
                id={fieldId("category")}
                className={inputClass()}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isView}
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Description" htmlFor={fieldId("description")}>
              <textarea
                id={fieldId("description")}
                rows={2}
                className={`${inputClass()} resize-none`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isView ? "" : "Optional"}
                disabled={isView}
              />
            </FormField>
          </div>
        </div>

        {/* Price & Stock */}
        <h3 className={`${sectionTitle} mt-6 border-t border-slate-200 pt-5`}>
          Price &amp; Stock
        </h3>
        <div className="mt-4 grid gap-x-12 gap-y-5 sm:grid-cols-2">
          <FormField
            label="Selling Price (LKR)"
            htmlFor={fieldId("price")}
            error={errors.price}
          >
            <input
              id={fieldId("price")}
              type="number"
              min="0"
              step="0.01"
              className={inputClass(Boolean(errors.price))}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={isView}
            />
          </FormField>

          <FormField label="QR Code" htmlFor={fieldId("qr")} error={errors.qrCode}>
            <div className="relative">
              <input
                id={fieldId("qr")}
                className={`${inputClass(Boolean(errors.qrCode))} ${isView ? "" : "pr-28"}`}
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                disabled={isView}
              />
              {!isView && (
                <button
                  type="button"
                  onClick={handleGenerateQr}
                  className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-[#d5daea] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#c3cbe2]"
                >
                  <Barcode size={14} aria-hidden="true" />
                  Generate
                </button>
              )}
            </div>
          </FormField>

          <FormField
            label={mode === "add" ? "Initial Quantity" : "Quantity On Hand"}
            htmlFor={fieldId("quantity")}
            error={errors.quantity}
            helper={
              mode === "edit"
                ? "A changed quantity is logged as a stock adjustment."
                : undefined
            }
          >
            <input
              id={fieldId("quantity")}
              type="number"
              step="1"
              className={inputClass(Boolean(errors.quantity))}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={isView}
            />
          </FormField>

          <FormField
            label="Low Stock Alert"
            htmlFor={fieldId("alert")}
            error={errors.lowStockAlert}
          >
            <div className="relative">
              <input
                id={fieldId("alert")}
                type="number"
                min="0"
                step="1"
                className={`${inputClass(Boolean(errors.lowStockAlert))} pr-12`}
                value={lowStockAlert}
                onChange={(e) => setLowStockAlert(e.target.value)}
                disabled={isView}
              />
              <TriangleAlert
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#e42d2d]"
              />
            </div>
          </FormField>

          <label className="flex items-center gap-3 text-sm font-bold text-[#111827] sm:col-start-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#1e3a8a]"
              checked={allowBackOrder}
              onChange={(e) => setAllowBackOrder(e.target.checked)}
              disabled={isView}
            />
            Allow Back Order
          </label>
        </div>
      </form>
    </Modal>
  );
}
