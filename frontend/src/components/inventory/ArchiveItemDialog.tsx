import { useEffect, useId, useRef } from "react";
import { TriangleAlert } from "lucide-react";

export interface ArchiveItemDialogProps {
  itemName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Archive confirmation (A07.11). */
export default function ArchiveItemDialog({
  itemName,
  onCancel,
  onConfirm,
}: ArchiveItemDialogProps) {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    cancelRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancelRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] rounded-2xl border border-[#e5e7eb] bg-white px-6 py-8 text-center sm:px-10"
      >
        <span
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fde2e2] text-[#e52d2d]"
        >
          <TriangleAlert size={28} />
        </span>
        <h2 id={titleId} className="mt-4 text-xl font-bold text-[#111827]">
          Archive "{itemName}"?
        </h2>
        <p id={messageId} className="mt-3 text-[15px] leading-[22px] text-[#6b7280]">
          This item will be archived and hidden from lists. It can be restored by
          an admin.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="h-[46px] rounded-lg border border-[#e5e7eb] bg-white text-sm font-semibold text-[#111827] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-[46px] rounded-lg bg-[#e52d2d] text-sm font-semibold text-white hover:bg-red-700"
          >
            Archive
          </button>
        </div>
      </div>
    </div>
  );
}
