import type { InvoiceStatus } from "../../types/billing";
import Badge from "../ui/Badge";

const variantMap: Record<InvoiceStatus, "success" | "warning" | "danger" | "neutral"> = {
  Paid: "success",
  Pending: "warning",
  Overdue: "danger",
  Draft: "neutral",
};

export default function StatusBadge({ status, label }: { status: InvoiceStatus; label?: string }) {
  return <Badge variant={variantMap[status]}>{label ?? status}</Badge>;
}