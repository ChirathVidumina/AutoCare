import { useEffect, useRef } from "react";
import { CheckCircle2, X } from "lucide-react";

export interface ToastProps {
  title: string;
  detail?: string;
  onClose: () => void;
  /** Closes by itself after this many milliseconds. */
  duration?: number;
}

/** A short success message in the bottom-right corner (Figma A05.04d "Invite sent"). */
export default function Toast({ title, detail, onClose, duration = 6000 }: ToastProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const timer = window.setTimeout(() => onCloseRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex w-[min(400px,calc(100vw-3rem))] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg print:hidden"
    >
      <CheckCircle2 size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#111827]">{title}</p>
        {detail && <p className="mt-0.5 text-xs text-[#566174]">{detail}</p>}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close message"
        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
