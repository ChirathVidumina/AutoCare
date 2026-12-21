import type { ReactNode } from "react";

export type BadgeTone =
  | "blue"
  | "grey"
  | "amber"
  | "green"
  | "purple"
  | "red"
  | "lightgrey";

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral";

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  /** Legacy prop kept for M4 StatusBadge compatibility. */
  variant?: BadgeVariant;
  /** Shows a small status dot before the label. */
  dot?: boolean;
  className?: string;
}

const toneStyles: Record<BadgeTone, string> = {
  blue: "bg-blue-50 text-blue-700",
  grey: "bg-slate-100 text-slate-700",
  amber: "bg-amber-50 text-amber-700",
  green: "bg-emerald-50 text-emerald-700",
  purple: "bg-purple-50 text-purple-700",
  red: "bg-red-50 text-red-700",
  lightgrey: "bg-slate-100 text-slate-500",
};

const variantToTone: Record<BadgeVariant, BadgeTone> = {
  success: "green",
  warning: "amber",
  danger: "red",
  info: "blue",
  neutral: "grey",
};

// eslint-disable-next-line react-refresh/only-export-components
export function badgeToneFor(value: string): BadgeTone {
  switch (value) {
    case "Registered":
    case "Open":
      return "blue";
    case "Walk-in":
    case "Pending":
    case "Normal":
      return "grey";
    case "In progress":
    case "In Progress":
      return "amber";
    case "Completed":
      return "green";
    case "Invoiced":
      return "purple";
    case "Cancelled":
    case "High":
      return "red";
    case "Low":
      return "lightgrey";
    default:
      return "grey";
  }
}

export default function Badge({
  children,
  tone,
  variant = "neutral",
  dot = false,
  className = "",
}: BadgeProps) {
  const resolvedTone = tone ?? variantToTone[variant] ?? "grey";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${toneStyles[resolvedTone]} ${className}`}
    >
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}