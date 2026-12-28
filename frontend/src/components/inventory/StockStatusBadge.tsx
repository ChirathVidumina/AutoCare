import type { StockStatus } from "../../types/inventory";

// Props: renders badge with appropriate styling based on stock status
type StockStatusBadgeProps = {
  status: StockStatus;
};

const badgeStyles: Record<StockStatus, string> = {
  "in-stock": "bg-[#dcfce7] text-[#15803d]",
  "low-stock": "bg-[#fef3c7] text-[#a16207]",
  "out-of-stock": "bg-[#fde2e2] text-[#c62828]",
};

const badgeLabels: Record<StockStatus, string> = {
  "in-stock": "In stock",
  "low-stock": "Low stock",
  "out-of-stock": "Out of stock",
};

export default function StockStatusBadge({ status }: StockStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${badgeStyles[status]}`}
    >
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-current" />
      {badgeLabels[status]}
    </span>
  );
}
