import type { ReactNode } from "react";

/** Label and value pair used in the view dialogs. */
export default function DetailField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#6b7280]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-[#111827]">{children}</dd>
    </div>
  );
}
