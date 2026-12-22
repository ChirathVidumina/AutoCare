import type { ReactNode } from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: string;
  footer?: ReactNode;
  valueClassName?: string;
  className?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  trend,
  footer,
  valueClassName = "text-[#111827]",
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-xs ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#566174]">{label}</p>
          <p className={`mt-1.5 text-2xl font-bold tracking-tight ${valueClassName}`}>
            {value}
          </p>
        </div>

        {icon && (
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-[#b45309]"
          >
            {icon}
          </span>
        )}
      </div>

      {trend && (
        <p className="mt-3 text-xs font-medium text-emerald-600">{trend}</p>
      )}

      {footer && <div className="mt-2">{footer}</div>}
    </div>
  );
}