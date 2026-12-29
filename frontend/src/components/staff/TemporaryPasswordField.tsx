import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { generateTemporaryPassword } from "../../utils/temporaryPassword";
import FormField from "../ui/FormField";
import { staffInputClass } from "./staffStyles";

export interface TemporaryPasswordFieldProps {
  value: string;
  onChange: (password: string) => void;
}

/** Read-only generated password; hidden until the administrator shows it. */
export default function TemporaryPasswordField({
  value,
  onChange,
}: TemporaryPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <FormField
      label="Temporary Password"
      htmlFor="staff-password"
      helper="Copy it now and give it to the person. It is not shown again."
    >
      <div className="relative">
        <input
          id="staff-password"
          type={visible ? "text" : "password"}
          readOnly
          autoComplete="off"
          value={value}
          className={`${staffInputClass()} pr-40 font-mono`}
        />
        <div className="absolute inset-y-0 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="rounded p-1 text-slate-500 hover:text-slate-800"
          >
            <Icon size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onChange(generateTemporaryPassword())}
            className="rounded text-xs font-semibold text-[#1d4ed8] hover:underline"
          >
            Generate New
          </button>
        </div>
      </div>
    </FormField>
  );
}
