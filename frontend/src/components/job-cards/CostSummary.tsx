import { VAT_RATE } from "../../constants/operations";
import type { JobCardTotals } from "../../types/operations";
import { formatLKR } from "../../utils/formatters";

export interface CostSummaryProps {
  totals: JobCardTotals;
}

export default function CostSummary({ totals }: CostSummaryProps) {
  const vatPercent = Math.round(VAT_RATE * 100);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-[#111827]">Cost Summary</h2>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#566174]">Labour total</dt>
          <dd className="font-medium text-[#111827]">{formatLKR(totals.labour)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#566174]">Parts total</dt>
          <dd className="font-medium text-[#111827]">{formatLKR(totals.parts)}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-100 pt-2.5">
          <dt className="text-[#566174]">Subtotal</dt>
          <dd className="font-medium text-[#111827]">{formatLKR(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#566174]">Service charge</dt>
          <dd className="font-medium text-[#111827]">
            {formatLKR(totals.serviceCharge)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#566174]">VAT ({vatPercent}%)</dt>
          <dd className="font-medium text-[#111827]">{formatLKR(totals.vat)}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3">
          <dt className="text-base font-semibold text-[#111827]">Grand Total</dt>
          <dd className="text-lg font-bold text-[#1e3a8a]">
            {formatLKR(totals.grandTotal)}
          </dd>
        </div>
      </dl>
    </section>
  );
}