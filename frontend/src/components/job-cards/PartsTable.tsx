import { Plus, Trash2 } from "lucide-react";
import type { JobPart } from "../../types/operations";
import { formatLKR } from "../../utils/formatters";

export interface PartsTableProps {
  parts: JobPart[];
  isEditable: boolean;
  onAddPart: () => void;
  onRemovePart: (partNo: string) => void;
}

export default function PartsTable({
  parts,
  isEditable,
  onAddPart,
  onRemovePart,
}: PartsTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-[#111827]">Parts Used</h2>
        {isEditable && (
          <button
            type="button"
            onClick={onAddPart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1e3a8a] hover:bg-slate-50 print:hidden"
          >
            <Plus size={14} aria-hidden="true" />
            Add Part
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#566174]">
            <tr>
              <th className="px-4 py-3">Part</th>
              <th className="px-4 py-3">Part No</th>
              <th className="px-4 py-3 text-right">Quantity</th>
              <th className="px-4 py-3 text-right">Unit price</th>
              <th className="px-4 py-3 text-right">Total</th>
              {isEditable && (
                <th className="px-4 py-3 text-right print:hidden">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[#111827]">
            {parts.map((part) => (
              <tr key={part.partNo} className="hover:bg-slate-50/70">
                <td className="px-4 py-3.5 font-medium">{part.name}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-[#566174]">
                  {part.partNo}
                </td>
                <td className="px-4 py-3.5 text-right">{part.qty}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right text-[#566174]">
                  {formatLKR(part.unitPrice)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium">
                  {formatLKR(part.qty * part.unitPrice)}
                </td>
                {isEditable && (
                  <td className="px-4 py-3.5 text-right print:hidden">
                    <button
                      type="button"
                      onClick={() => onRemovePart(part.partNo)}
                      aria-label={`Remove ${part.name}`}
                      className="text-slate-500 hover:text-red-600"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </td>
                )}
              </tr>
            ))}

            {parts.length === 0 && (
              <tr>
                <td
                  colSpan={isEditable ? 6 : 5}
                  className="px-4 py-8 text-center text-sm text-[#566174]"
                >
                  No parts used yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}