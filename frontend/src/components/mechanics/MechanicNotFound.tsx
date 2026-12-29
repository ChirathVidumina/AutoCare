import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes";
import { primaryButton } from "../staff/staffStyles";
import EmptyState from "../ui/EmptyState";

export default function MechanicNotFound() {
  return (
    <EmptyState
      title="Mechanic not found"
      description="This mechanic may have been archived."
      action={
        <Link to={ROUTES.MECHANICS} className={primaryButton}>
          Back to mechanics
        </Link>
      }
    />
  );
}
