import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import FormField from "../../components/ui/FormField";
import SegmentedControl from "../../components/ui/SegmentedControl";
import { ROUTES } from "../../constants/routes";
import useInventory from "../../hooks/useInventory";
import { mockDeliveryNotes } from "../../mocks/inventoryMockData";
import { recordStockMovement } from "../../mocks/inventoryStore";
import { jobCards } from "../../mocks/jobCardsData";
import { toISODateString } from "../../utils/date";
import { formatSignedQuantity } from "../../utils/inventoryRules";

/** Consumption is created from job cards, so it can't be picked here. */
type RecordableType = "receipt" | "issue" | "adjustment";

type FormErrors = { item?: string; quantity?: string; date?: string };

const typeOptions = [
  { value: "receipt", label: "Receipt" },
  { value: "issue", label: "Issue" },
  { value: "adjustment", label: "Adjustment" },
] as const;

const adjustmentReasons = ["Stock count", "Damaged stock", "Returned to supplier"];

function getReferences(
  type: RecordableType,
  usedReferences: Set<string | undefined>
): { value: string; label: string }[] {
  switch (type) {
    case "receipt":
      return mockDeliveryNotes
        .filter((note) => !usedReferences.has(note))
        .map((note) => ({ value: note, label: `${note} · Supplier delivery` }));
    case "issue":
      return jobCards
        .filter((job) => job.status === "Open" || job.status === "In progress")
        .map((job) => ({ value: job.id, label: `${job.id} · Job card` }));
    case "adjustment":
      return adjustmentReasons.map((reason) => ({ value: reason, label: reason }));
  }
}

function inputClass(hasError?: boolean) {
  return `w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-3 text-sm text-[#111827] outline-none placeholder:text-[#6b7280] focus:bg-white focus:ring-2 ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#e5e7eb] focus:border-[#1e3a8a] focus:ring-blue-100"
  }`;
}

/** Record a receipt, issue or adjustment (A07.09). */
export default function RecordMovementPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inventory = useInventory();
  const items = inventory.items.filter((item) => !item.archived);
  const today = toISODateString(new Date());

  // "Restock" on the low stock page opens this form with ?item=IT-0001
  const [itemId, setItemId] = useState(searchParams.get("item") ?? "");
  const [type, setType] = useState<RecordableType>("receipt");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState(today);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const item = items.find((candidate) => candidate.id === itemId);
  const references = getReferences(
    type,
    new Set(inventory.movements.map((movement) => movement.reference))
  );

  const entered = Number(quantity);
  const isWholeNumber = quantity.trim() !== "" && Number.isInteger(entered);
  const isValidQuantity =
    isWholeNumber && (type === "adjustment" ? entered !== 0 : entered > 0);
  const change = isValidQuantity ? (type === "issue" ? -entered : entered) : 0;
  const newBalance = item ? item.quantity + change : 0;

  function getErrors(): FormErrors {
    const found: FormErrors = {};
    if (!item) found.item = "Select an item.";
    if (!isValidQuantity) {
      found.quantity =
        type === "adjustment"
          ? "Enter a whole number other than 0."
          : "Enter a whole number of at least 1.";
    } else if (item && change < 0 && newBalance < 0 && !item.allowBackOrder) {
      found.quantity = `Only ${Math.max(0, item.quantity)} in stock.`;
    }
    if (!date) found.date = "Select a date.";
    else if (date > today) found.date = "Date can't be in the future.";
    return found;
  }

  const errors = submitted ? getErrors() : {};

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(getErrors()).length > 0) return;

    recordStockMovement({
      date,
      itemId,
      type,
      quantity: change,
      reference: reference || undefined,
      notes: notes.trim() || undefined,
    });
    navigate(ROUTES.STOCK_MOVEMENTS);
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <Link
        to={ROUTES.STOCK_MOVEMENTS}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#6b7280] hover:text-[#1e3a8a]"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        Stock Movements
      </Link>
      <h1 className="text-xl font-semibold text-[#111827]">Record Movement</h1>
      <p className="mt-0.5 text-sm text-[#566174]">
        Add a stock receipt, issue or adjustment
      </p>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-[#e5e7eb] bg-white p-7"
        >
          <h2 className="text-lg font-semibold text-[#111827]">Movement details</h2>

          <FormField label="Item" htmlFor="movement-item" required error={errors.item}>
            <select
              id="movement-item"
              value={item ? itemId : ""}
              onChange={(e) => setItemId(e.target.value)}
              className={inputClass(Boolean(errors.item))}
            >
              <option value="">Select an item</option>
              {items.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.partNumber})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Type" required>
            <SegmentedControl<RecordableType>
              ariaLabel="Movement type"
              options={typeOptions}
              value={type}
              onChange={(next) => {
                setType(next);
                setReference("");
              }}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Quantity"
              htmlFor="movement-quantity"
              required
              error={errors.quantity}
              helper={
                type === "adjustment"
                  ? "Use a minus number to remove stock, e.g. -2."
                  : undefined
              }
            >
              <input
                id="movement-quantity"
                type="number"
                step="1"
                min={type === "adjustment" ? undefined : 1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={inputClass(Boolean(errors.quantity))}
              />
            </FormField>

            <FormField label="Date" htmlFor="movement-date" error={errors.date}>
              <input
                id="movement-date"
                type="date"
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass(Boolean(errors.date))}
              />
            </FormField>
          </div>

          <FormField label="Reference" htmlFor="movement-reference">
            <select
              id="movement-reference"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className={inputClass()}
            >
              <option value="">No reference</option>
              {references.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Notes" htmlFor="movement-notes">
            <textarea
              id="movement-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional"
              className={`${inputClass()} resize-none`}
            />
          </FormField>

          <div className="flex justify-end gap-4 pt-2">
            <Link
              to={ROUTES.STOCK_MOVEMENTS}
              className="rounded-lg border border-[#e5e7eb] bg-white px-12 py-3 text-sm font-semibold text-[#111827] hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-[#1e3a8a] px-12 py-3 text-sm font-semibold text-white hover:bg-[#172e6e]"
            >
              Save
            </button>
          </div>
        </form>

        {/* Live preview of the new balance */}
        <section
          aria-labelledby="balance-heading"
          className="rounded-xl border border-[#e5e7eb] bg-white p-6"
        >
          <h2 id="balance-heading" className="text-lg font-semibold text-[#111827]">
            Stock after this movement
          </h2>
          {item ? (
            <>
              <p className="mt-4 font-medium text-[#111827]">{item.name}</p>
              <dl className="mt-5 space-y-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#6b7280]">Current stock</dt>
                  <dd className="text-[15px] font-semibold text-[#111827]">{item.quantity}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#6b7280]">This movement</dt>
                  <dd
                    className={`text-[15px] font-semibold ${
                      change < 0
                        ? "text-[#e52d2d]"
                        : change > 0
                          ? "text-[#15803d]"
                          : "text-[#111827]"
                    }`}
                  >
                    {formatSignedQuantity(change)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-[#e5e7eb] pt-4">
                  <dt className="font-medium text-[#111827]">New balance</dt>
                  <dd
                    className={`text-xl font-bold ${
                      newBalance < 0 ? "text-[#e52d2d]" : "text-[#111827]"
                    }`}
                  >
                    {newBalance}
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="mt-4 text-sm text-[#6b7280]">
              Select an item to see its new balance.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
