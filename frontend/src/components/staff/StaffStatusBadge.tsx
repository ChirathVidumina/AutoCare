import type { StaffStatus } from "../../types/staff";

const styles: Record<StaffStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-[#dcfce7] text-[#15803d]" },
  inactive: { label: "Inactive", className: "bg-[#e0f0ff] text-[#0b6bb5]" },
};

export default function StaffStatusBadge({ status }: { status: StaffStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
