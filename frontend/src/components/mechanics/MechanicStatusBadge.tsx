import type { MechanicStatus } from "../../types/mechanic";

const styles: Record<MechanicStatus, { label: string; className: string }> = {
  available: { label: "Available", className: "bg-[#dcfce7] text-[#15803d]" },
  "on-job": { label: "On a Job", className: "bg-[#fef3c7] text-[#a16207]" },
  inactive: { label: "Inactive", className: "bg-[#e0f0ff] text-[#0b6bb5]" },
};

export default function MechanicStatusBadge({ status }: { status: MechanicStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
