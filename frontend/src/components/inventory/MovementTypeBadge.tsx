import type { StockMovementType } from "../../types/inventory";

const styles: Record<StockMovementType, string> = {
  issue: "bg-[#e0f0ff] text-[#0b6bb5]",
  receipt: "bg-[#dcfce7] text-[#15803d]",
  consumption: "bg-[#fef3c7] text-[#a16207]",
  adjustment: "bg-[#e5e7eb] text-[#4b5563]",
};

const labels: Record<StockMovementType, string> = {
  issue: "Issue",
  receipt: "Receipt",
  consumption: "Consumption",
  adjustment: "Adjustment",
};

export default function MovementTypeBadge({ type }: { type: StockMovementType }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[type]}`}
    >
      {labels[type]}
    </span>
  );
}
