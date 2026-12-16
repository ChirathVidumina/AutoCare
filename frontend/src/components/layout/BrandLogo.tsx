import { CarFront } from "lucide-react";
import { APP_CONFIG } from "../../constants/app";

type BrandLogoProps = {
  /** "light" for dark backgrounds (sidebar), "dark" for light backgrounds. */
  tone?: "light" | "dark";
  className?: string;
};

/** Auto Care logo mark and name, used in the sidebar and standalone pages. */
export default function BrandLogo({ tone = "light", className = "" }: BrandLogoProps) {
  const isLight = tone === "light";

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isLight ? "bg-white/10 text-[#70a7ff] ring-1 ring-white/20" : "bg-[#253f8d] text-white"
        }`}
      >
        <CarFront size={20} />
      </span>
      <span className="leading-tight">
        <span className={`block text-lg font-bold tracking-wide ${isLight ? "text-white" : "text-slate-900"}`}>
          {APP_CONFIG.APP_NAME}
        </span>
        <span className={`block text-[11px] font-medium ${isLight ? "text-white/60" : "text-slate-500"}`}>
          Service Centre
        </span>
      </span>
    </span>
  );
}
