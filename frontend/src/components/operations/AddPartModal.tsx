import { useMemo, useState, type FormEvent } from "react";
import { Package, Search } from "lucide-react";
import {
  getPartStockStatus,
  partsCatalogue,
  type CataloguePart,
} from "../../mocks/partsCatalogue";
import type { JobPart } from "../../types/operations";
import { formatLKR } from "../../utils/formatters";
import Badge from "../ui/Badge";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";

export interface AddPartModalProps {
  existingParts: JobPart[];
  onClose: () => void;
  onSave: (part: JobPart) => void;
}

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2";

function inputBorder(hasError?: boolean) {
  return hasError
    ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100";
}

function stockBadge(part: CataloguePart) {
  const status = getPartStockStatus(part);
  if (status === "out-of-stock") {
    return (
      <Badge tone="red" dot>
        Out of stock
      </Badge>
    );
  }
  if (status === "low-stock") {
    return (
      <Badge tone="amber" dot>
        Low stock ({part.stockQty})
      </Badge>
    );
  }
  return (
    <Badge tone="green" dot>
      In stock ({part.stockQty})
    </Badge>
  );
}

export default function AddPartModal({
  existingParts,
  onClose,
  onSave,
}: AddPartModalProps) {
  const [search, setSearch] = useState("");
  const [selectedPartNo, setSelectedPartNo] = useState("");
  const [qtyInput, setQtyInput] = useState("1");
  const [submitted, setSubmitted] = useState(false);

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partsCatalogue;
    return partsCatalogue.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.partNo.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [search]);

  const selectedPart = useMemo(
    () => partsCatalogue.find((p) => p.partNo === selectedPartNo),
    [selectedPartNo]
  );

  const alreadyOnJob = selectedPart
    ? existingParts.find((p) => p.partNo === selectedPart.partNo)?.qty ?? 0
    : 0;

  const remainingStock = selectedPart
    ? Math.max(0, selectedPart.stockQty - alreadyOnJob)
    : 0;

  const qtyNum = Number(qtyInput);
  const lineTotal =
    selectedPart && Number.isInteger(qtyNum) && qtyNum > 0
      ? qtyNum * selectedPart.unitPrice
      : 0;

  const getErrors = () => {
    const errors: { part?: string; qty?: string } = {};

    if (!selectedPart) {
      errors.part = "Select a part from inventory.";
    } else if (remainingStock <= 0) {
      errors.part = "No remaining stock available for this part.";
    }

    if (!qtyInput.trim() || !Number.isInteger(qtyNum) || qtyNum < 1) {
      errors.qty = "Enter a whole number of at least 1.";
    } else if (selectedPart && qtyNum > remainingStock) {
      errors.qty = `Only ${remainingStock} remaining in stock.`;
    }

    return errors;
  };

  const errors = submitted ? getErrors() : {};

  const commitSave = () => {
    setSubmitted(true);
    const currentErrors = getErrors();
    if (currentErrors.part || currentErrors.qty || !selectedPart) return;

    onSave({
      partNo: selectedPart.partNo,
      name: selectedPart.name,
      qty: qtyNum,
      unitPrice: selectedPart.unitPrice,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitSave();
  };

  return (
    <Modal
      title="Add Part"
      subtitle="Select a spare part from inventory and enter the quantity used."
      size="md"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={commitSave}
            className="rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
          >
            Add Part
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Search box */}
        <FormField label="Search inventory" htmlFor="part-search">
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="part-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by part name, part no or category"
              className="w-full rounded-lg border border-slate-300 bg-[#f5f7fb] py-2.5 pl-10 pr-3 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:border-[#1e3a8a] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </FormField>

        {/* Scrollable parts list */}
        <div>
          <div
            role="radiogroup"
            aria-label="Select spare part"
            className={`max-h-56 divide-y divide-slate-200 overflow-y-auto rounded-xl border bg-white ${
              errors.part ? "border-red-500" : "border-slate-200"
            }`}
          >
            {filteredParts.map((part) => {
              const outOfStock = part.stockQty <= 0;
              const isSelected = part.partNo === selectedPartNo;

              return (
                <button
                  key={part.partNo}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={outOfStock}
                  onClick={() => setSelectedPartNo(part.partNo)}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${
                    isSelected
                      ? "bg-blue-50/70 ring-1 ring-inset ring-[#1e3a8a]"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#111827]">
                      {part.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#566174]">
                      <span className="font-mono">{part.partNo}</span> · {part.category}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-semibold text-[#111827]">
                      {formatLKR(part.unitPrice)}
                    </span>
                    {stockBadge(part)}
                  </div>
                </button>
              );
            })}

            {filteredParts.length === 0 && (
              <div className="flex flex-col items-center gap-1.5 px-4 py-8 text-center text-sm text-[#566174]">
                <Package size={20} aria-hidden="true" className="text-slate-400" />
                <span>No matching parts found.</span>
              </div>
            )}
          </div>

          {errors.part && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.part}
            </p>
          )}
        </div>

        {/* Quantity & Unit Price */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Quantity"
            htmlFor="part-qty"
            required
            helper={
              selectedPart
                ? alreadyOnJob > 0
                  ? `${remainingStock} left (${alreadyOnJob} already on this job)`
                  : `Available in stock: ${selectedPart.stockQty}`
                : "Select a part first"
            }
            error={errors.qty}
          >
            <input
              id="part-qty"
              type="number"
              min="1"
              max={selectedPart ? Math.max(1, remainingStock) : undefined}
              step="1"
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
              className={`${baseInput} ${inputBorder(Boolean(errors.qty))}`}
            />
          </FormField>

          <FormField label="Unit price" htmlFor="part-unit-price">
            <input
              id="part-unit-price"
              type="text"
              readOnly
              value={selectedPart ? formatLKR(selectedPart.unitPrice) : "—"}
              className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-[#566174] outline-none"
            />
          </FormField>
        </div>

        {/* Line Total Preview */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#f5f7fb] px-4 py-3">
          <span className="text-sm font-medium text-[#566174]">Line total</span>
          <span className="text-base font-bold text-[#1e3a8a]">
            {formatLKR(lineTotal)}
          </span>
        </div>
      </form>
    </Modal>
  );
}