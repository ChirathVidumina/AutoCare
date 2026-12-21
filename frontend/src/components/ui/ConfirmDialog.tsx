import type { ReactNode } from "react";
import Modal from "./Modal";

export interface ConfirmDialogProps {
  open?: boolean;
  title: string;
  message: ReactNode;
  rule?: string;
  ruleTone?: "muted" | "danger";
  cancelLabel?: string;
  confirmLabel: string;
  confirmDisabled?: boolean;
  tone?: "danger" | "primary";
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  open = true,
  title,
  message,
  rule,
  ruleTone = "muted",
  cancelLabel = "Cancel",
  confirmLabel,
  confirmDisabled = false,
  tone = "danger",
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const confirmClasses =
    tone === "danger"
      ? "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300"
      : "bg-[#1e3a8a] text-white hover:bg-[#172e6e] disabled:bg-slate-300";

  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      onClose={onCancel}
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-[#111827]">
        <div>{message}</div>
        {rule && (
          <p
            className={`rounded-lg px-3 py-2 text-xs ${
              ruleTone === "danger"
                ? "bg-red-50 font-medium text-red-700"
                : "bg-slate-50 text-[#566174]"
            }`}
          >
            {rule}
          </p>
        )}
      </div>
    </Modal>
  );
}