import type { AuditInfo } from "../../types/operations";
import { formatDate, formatDateTime } from "../../utils/formatters";

export interface AuditLineProps {
  audit: AuditInfo;
  createdLabel?: string;
  includeTime?: boolean;
  className?: string;
}

export default function AuditLine({
  audit,
  createdLabel = "Created by",
  includeTime = false,
  className = "",
}: AuditLineProps) {
  const createdDate = formatDate(audit.createdAt);
  const updatedDate = audit.updatedAt
    ? includeTime
      ? formatDateTime(audit.updatedAt)
      : formatDate(audit.updatedAt)
    : null;

  return (
    <p className={`text-xs text-[#566174] ${className}`}>
      {createdLabel} {audit.createdBy} on {createdDate}
      {audit.updatedBy && updatedDate && (
        <>
          {" "}
          · Last updated by {audit.updatedBy} on {updatedDate}
        </>
      )}
    </p>
  );
}