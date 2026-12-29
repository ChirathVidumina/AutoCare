import { useState } from "react";
import { generateTemporaryPassword } from "../../utils/temporaryPassword";
import ConfirmDialog from "../ui/ConfirmDialog";
import Modal from "../ui/Modal";
import { primaryButton } from "./staffStyles";
import TemporaryPasswordField from "./TemporaryPasswordField";

export interface ResetPasswordDialogProps {
  name: string;
  onClose: () => void;
}

/** Confirms the reset, then shows the new temporary password once. */
export default function ResetPasswordDialog({ name, onClose }: ResetPasswordDialogProps) {
  const [password, setPassword] = useState<string | null>(null);

  if (password === null) {
    return (
      <ConfirmDialog
        title="Reset password"
        message={`Create a new temporary password for ${name}? The current password will stop working.`}
        confirmLabel="Reset Password"
        onCancel={onClose}
        // The API call that saves the new password goes here
        onConfirm={() => setPassword(generateTemporaryPassword())}
      />
    );
  }

  return (
    <Modal
      title="New temporary password"
      subtitle={`For ${name}`}
      size="sm"
      onClose={onClose}
      footer={
        <button type="button" onClick={onClose} className={primaryButton}>
          Done
        </button>
      }
    >
      <TemporaryPasswordField value={password} onChange={setPassword} />
    </Modal>
  );
}
