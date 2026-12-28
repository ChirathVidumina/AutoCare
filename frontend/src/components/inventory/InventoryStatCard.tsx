import type { LucideIcon } from "lucide-react";

export interface InventoryStatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
}

/** Stat card with the blue icon tile used on the stock pages (A07.05, A07.08). */
export default function InventoryStatCard({
  label,
  value,
  icon: Icon,
}: InventoryStatCardProps) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-[#e5e7eb] bg-white p-5">
      <div>
        <p className="text-sm text-[#6b7280]">{label}</p>
        <p className="mt-2 text-[28px] font-bold leading-tight text-[#111827]">
          {value.toLocaleString()}
        </p>
      </div>
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8eefb] text-[#1e3a8a]"
      >
        <Icon size={24} />
      </span>
    </div>
  );
}
