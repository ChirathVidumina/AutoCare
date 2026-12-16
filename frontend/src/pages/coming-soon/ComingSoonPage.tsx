import { Link } from "react-router-dom";
import { Hammer } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import { ROUTES } from "../../constants/routes";

type ComingSoonPageProps = {
  title: string;
  description?: string;
};

/** Placeholder for modules that are planned but not built yet. */
export default function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <div className="p-8">
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16">
        <EmptyState
          icon={<Hammer className="h-6 w-6" aria-hidden="true" />}
          title={`${title}: coming soon`}
          description={
            description ?? "This module is under development and will be available in an upcoming release."
          }
          action={
            <Link
              to={ROUTES.DASHBOARD}
              className="text-sm font-semibold text-[#253f8d] hover:underline"
            >
              Go to dashboard
            </Link>
          }
        />
      </div>
    </div>
  );
}
