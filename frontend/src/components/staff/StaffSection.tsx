import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export interface StaffSectionProps {
  title: string;
  icon: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
}

/** White card with an icon and title, used for each group of staff fields. */
export default function StaffSection({
  title,
  icon: Icon,
  action,
  children,
}: StaffSectionProps) {
  return (
    <section className="rounded-xl border border-slate-300 bg-white p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-base font-semibold text-[#111827]">
          <Icon size={20} aria-hidden="true" className="shrink-0 text-[#1e3a8a]" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
