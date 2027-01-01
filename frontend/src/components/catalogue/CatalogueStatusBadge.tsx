import type { CatalogueStatus } from "../../types/catalogue";
import Badge from "../ui/Badge";

export default function CatalogueStatusBadge({ status }: { status: CatalogueStatus }) {
  return (
    <Badge tone={status === "Active" ? "green" : "grey"} dot>
      {status}
    </Badge>
  );
}
