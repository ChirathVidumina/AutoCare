import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";
import { ROUTES } from "../../constants/routes";
import useDocumentTitle from "../../hooks/useDocumentTitle";

/** Shown for any URL that does not match a route. */
export default function NotFoundPage() {
  useDocumentTitle("Page not found");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7eaf3] text-[#253f8d]">
        <SearchX size={30} aria-hidden="true" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[#253f8d]">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-500">
        The page you are looking for does not exist or has been moved. Check the address, or go back to the dashboard.
      </p>
      <Link
        to={ROUTES.DASHBOARD}
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#253f8d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1d3270] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#253f8d]"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to dashboard
      </Link>
    </div>
  );
}
