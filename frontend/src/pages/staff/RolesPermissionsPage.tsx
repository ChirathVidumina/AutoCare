import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react";
import { primaryButton, secondaryButton } from "../../components/staff/staffStyles";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { ROUTES } from "../../constants/routes";
import useStaff from "../../hooks/useStaff";
import { updateRolePermissions } from "../../mocks/staffStore";
import {
  PERMISSIONS,
  type PermissionId,
  type RoleDefinition,
} from "../../types/staff";

/** Staff, roles and settings belong to administrators only, so it can't be switched. */
const LOCKED_PERMISSION: PermissionId = "STAFF_SETTINGS_MANAGE";

function hasChanges(role: RoleDefinition, draft: PermissionId[]): boolean {
  return (
    draft.length !== role.permissions.length ||
    draft.some((permission) => !role.permissions.includes(permission))
  );
}

/** Choose what each system role can do (A09.07). */
export default function RolesPermissionsPage() {
  const navigate = useNavigate();
  const { staff, roles } = useStaff();

  const [selected, setSelected] = useState<RoleDefinition["name"]>("Service Manager");
  const role = roles.find((item) => item.name === selected) ?? roles[0];
  const [draft, setDraft] = useState<PermissionId[]>(role.permissions);
  const [pendingRole, setPendingRole] = useState<RoleDefinition | null>(null);
  const [saved, setSaved] = useState(false);
  const changed = hasChanges(role, draft);

  function openRole(next: RoleDefinition) {
    setSelected(next.name);
    setDraft(next.permissions);
    setPendingRole(null);
    setSaved(false);
  }

  function toggle(permission: PermissionId) {
    setSaved(false);
    setDraft((prev) =>
      prev.includes(permission)
        ? prev.filter((id) => id !== permission)
        : [...prev, permission]
    );
  }

  function handleSave() {
    updateRolePermissions(role.name, draft);
    setSaved(true);
  }

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <h1 className="text-xl font-semibold text-[#111827]">Roles &amp; Permissions</h1>
      <p className="mt-0.5 text-sm text-[#566174]">Choose what each role can do</p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        {/* Role list */}
        <section
          aria-labelledby="roles-title"
          className="rounded-xl border border-[#e5e7eb] bg-white p-3 pb-5"
        >
          <h2 id="roles-title" className="px-3 py-3 text-base font-semibold text-[#111827]">
            Roles
          </h2>
          <ul className="grid gap-2">
            {roles.map((item) => {
              const current = item.name === role.name;
              const count = staff.filter(
                (member) => !member.archived && member.systemRole === item.name
              ).length;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    aria-current={current ? "true" : undefined}
                    onClick={() => {
                      if (current) return;
                      if (changed) setPendingRole(item);
                      else openRole(item);
                    }}
                    className={`relative w-full rounded-lg px-5 py-3 text-left ${
                      current ? "bg-[#e8eefb]" : "hover:bg-slate-50"
                    }`}
                  >
                    {current && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2.5 left-0 w-1 rounded-full bg-[#facc15]"
                      />
                    )}
                    <span className="block text-sm font-semibold text-[#111827]">
                      {item.name}
                    </span>
                    <span className="mt-1 block text-xs text-[#6b7280]">{count} staff</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Permissions of the selected role */}
        <section
          aria-labelledby="role-name"
          className="rounded-xl border border-[#e5e7eb] bg-white p-5 sm:px-7"
        >
          <h2 id="role-name" className="text-lg font-semibold text-[#111827]">
            {role.name}
          </h2>
          <p className="mt-1 text-sm text-[#6b7280]">{role.description}</p>

          <ul className="mt-5 divide-y divide-[#e5e7eb] border-t border-[#e5e7eb]">
            {PERMISSIONS.map(({ id, label }) => {
              const on = draft.includes(id);
              const locked = id === LOCKED_PERMISSION;
              return (
                <li key={id} className="flex min-h-12 items-center justify-between gap-4 py-2">
                  <div>
                    <span id={`permission-${id}`} className="text-sm text-[#111827]">
                      {label}
                    </span>
                    {locked && (
                      <p className="text-xs text-[#6b7280]">
                        Administrators only
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-labelledby={`permission-${id}`}
                    disabled={locked}
                    onClick={() => toggle(id)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a] disabled:cursor-not-allowed disabled:opacity-60 ${
                      on ? "bg-[#1e3a8a]" : "bg-[#d1d5db]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        on ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 flex items-center gap-2 text-xs text-[#6b7280]">
            <Info size={18} aria-hidden="true" className="shrink-0 text-[#1e3a8a]" />
            A role change applies at the person's next sign-in.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
            <p role="status" className="text-sm font-semibold text-[#15803d] empty:hidden">
              {saved ? "Changes saved." : ""}
            </p>
            <button
              type="button"
              onClick={() => navigate(ROUTES.STAFF)}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!changed}
              onClick={handleSave}
              className={primaryButton}
            >
              Save changes
            </button>
          </div>
        </section>
      </div>

      {pendingRole && (
        <ConfirmDialog
          title="Discard changes?"
          message={`Your changes to ${role.name} are not saved.`}
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onCancel={() => setPendingRole(null)}
          onConfirm={() => openRole(pendingRole)}
        />
      )}
    </div>
  );
}
