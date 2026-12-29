import { useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Contact,
  Pencil,
  RotateCcwKey,
  Save,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import ResetPasswordDialog from "../../components/staff/ResetPasswordDialog";
import StaffField, { type StaffFieldChange } from "../../components/staff/StaffField";
import StaffPhoto from "../../components/staff/StaffPhoto";
import StaffSection from "../../components/staff/StaffSection";
import StaffStatusBadge from "../../components/staff/StaffStatusBadge";
import {
  primaryButton,
  secondaryButton,
  staffInputClass,
} from "../../components/staff/staffStyles";
import AuditLine from "../../components/ui/AuditLine";
import EmptyState from "../../components/ui/EmptyState";
import FormField from "../../components/ui/FormField";
import { ROUTES } from "../../constants/routes";
import useStaff from "../../hooks/useStaff";
import { updateStaffMember } from "../../mocks/staffStore";
import type { StaffMember } from "../../types/staff";
import { fullName } from "../../utils/formatters";
import {
  formatLastLogin,
  timeWithUs,
  toStaffData,
  toStaffForm,
  validateStaffForm,
  type StaffFieldName,
  type StaffFormErrors,
} from "../../utils/staffRules";

type TabId = "personal" | "contact" | "employment" | "access";

const tabs: { id: TabId; title: string; icon: LucideIcon; fields: StaffFieldName[] }[] = [
  {
    id: "personal",
    title: "Personal Information",
    icon: UserRound,
    fields: ["firstName", "lastName", "dateOfBirth", "gender"],
  },
  {
    id: "contact",
    title: "Contact Details",
    icon: Contact,
    fields: ["email", "phone", "address"],
  },
  {
    id: "employment",
    title: "Employment Information",
    icon: BriefcaseBusiness,
    fields: ["jobTitle", "joinedDate", "status"],
  },
  {
    id: "access",
    title: "System Access & Permissions",
    icon: ShieldCheck,
    fields: ["systemRole"],
  },
];

/** View and edit one staff member (A09.03 - A09.06). */
export default function StaffProfilePage() {
  const { id } = useParams();
  const { staff } = useStaff();
  const member = staff.find((person) => person.id === id && !person.archived);

  if (!member) {
    return (
      <EmptyState
        title="Staff member not found"
        description="This person may have been archived."
        action={
          <Link to={ROUTES.STAFF} className={primaryButton}>
            Back to staff
          </Link>
        }
      />
    );
  }
  return <StaffProfile key={member.id} member={member} staff={staff} />;
}

function StaffProfile({ member, staff }: { member: StaffMember; staff: StaffMember[] }) {
  // "?edit=1" opens the page ready to edit
  const [searchParams, setSearchParams] = useSearchParams();
  const editing = searchParams.get("edit") === "1";

  const [tabId, setTabId] = useState<TabId>("personal");
  const [draft, setDraft] = useState(() => toStaffForm(member));
  const [errors, setErrors] = useState<StaffFormErrors>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const values = editing ? draft : toStaffForm(member);
  const name = fullName(member.firstName, member.lastName);
  const tab = tabs.find((item) => item.id === tabId) ?? tabs[0];

  function startEditing(avatarUrl = member.avatarUrl) {
    setDraft({ ...toStaffForm(member), avatarUrl });
    setErrors({});
    setSavedMessage("");
    setSearchParams({ edit: "1" }, { replace: true });
  }

  function stopEditing() {
    setErrors({});
    setSearchParams({}, { replace: true });
  }

  const handleChange: StaffFieldChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  function handlePhoto(avatarUrl: string) {
    if (editing) setDraft((prev) => ({ ...prev, avatarUrl }));
    else startEditing(avatarUrl);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const found = validateStaffForm(draft, staff, member);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Open a tab that has an error, unless the current one already does
      const hasError = (item: (typeof tabs)[number]) => item.fields.some((f) => found[f]);
      const target = hasError(tab) ? tab : tabs.find(hasError);
      if (target) setTabId(target.id);
      return;
    }
    updateStaffMember(member.id, toStaffData(draft));
    stopEditing();
    setSavedMessage("Changes saved.");
  }

  const stats = [
    { label: "Job cards", value: member.jobCardCount.toLocaleString() },
    { label: "Customers", value: member.customerCount.toLocaleString() },
    { label: "With us", value: timeWithUs(member.joinedDate), green: true },
  ];

  return (
    <div className="min-h-full bg-[#f5f7fb] p-6 sm:p-8">
      <Link
        to={ROUTES.STAFF}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1e3a8a] hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Staff Overview
      </Link>
      <h1 className="mt-2 text-xl font-semibold text-[#111827]">
        {editing ? "Edit Staff Member" : "Staff Member"}
      </h1>
      <p className="mt-0.5 text-sm text-[#566174]">
        Manage staff accounts and system access
      </p>

      {/* Header card */}
      <div className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-6 rounded-xl border border-slate-300 bg-white p-6 sm:px-9">
        <StaffPhoto
          shape="square"
          name={name}
          imageUrl={values.avatarUrl}
          onChange={handlePhoto}
        />
        <div>
          <p className="text-2xl font-semibold text-[#111827]">{name}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-[#e0f0ff] px-2.5 py-1 text-sm font-medium text-[#1e3a8a]">
              {member.systemRole}
            </span>
            <StaffStatusBadge status={member.status} />
          </div>
          <p className="mt-3 text-sm font-medium text-[#6b7280]">Staff ID: {member.id}</p>
        </div>
        <dl className="flex flex-wrap gap-5 lg:ml-auto">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="min-w-[107px] rounded-lg border border-slate-300 px-4 py-3.5"
            >
              <dt className="text-sm font-semibold text-[#111827]">{stat.label}</dt>
              <dd
                className={`mt-1 text-sm font-semibold ${
                  stat.green ? "text-[#15803d]" : "text-[#4b5563]"
                }`}
              >
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Tabs */}
      <nav
        aria-label="Staff details"
        className="mt-8 flex gap-x-10 overflow-x-auto border-b border-slate-400"
      >
        {tabs.map(({ id, title, icon: Icon, fields }) => {
          const current = id === tabId;
          return (
            <button
              key={id}
              type="button"
              aria-current={current ? "true" : undefined}
              onClick={() => setTabId(id)}
              className={`-mb-px flex shrink-0 items-center gap-2.5 border-b-2 px-1 pb-3 text-sm font-semibold ${
                current
                  ? "border-[#1e3a8a] text-[#1e3a8a]"
                  : "border-transparent text-[#6b7280] hover:text-[#1e3a8a]"
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              {title}
              {fields.some((field) => errors[field]) && (
                <span className="h-2 w-2 rounded-full bg-red-600">
                  <span className="sr-only">Has errors</span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid gap-6">
        <StaffSection
          title={tab.title}
          icon={tab.icon}
          action={
            !editing && (
              <button
                type="button"
                onClick={() => startEditing()}
                className="inline-flex items-center gap-2 rounded text-sm font-semibold text-[#1e3a8a] hover:underline"
              >
                {tabId !== "access" && <Pencil size={16} aria-hidden="true" />}
                {tabId === "access" ? "Manage" : "Edit"}
              </button>
            )
          }
        >
          <fieldset disabled={!editing} className="min-w-0">
            <legend className="sr-only">{tab.title}</legend>
            <div className="grid max-w-3xl gap-x-12 gap-y-6 sm:grid-cols-2">
              {tab.fields.map((field) => (
                <StaffField
                  key={field}
                  name={field}
                  values={values}
                  errors={errors}
                  onChange={handleChange}
                />
              ))}
              {tabId === "access" && (
                <FormField label="Last login" htmlFor="staff-last-login">
                  <input
                    id="staff-last-login"
                    readOnly
                    value={formatLastLogin(member.lastLoginAt)}
                    className={staffInputClass()}
                  />
                </FormField>
              )}
            </div>
          </fieldset>

          {tabId === "access" && (
            <>
              <p className="mt-4 text-xs text-[#6b7280]">
                Mechanics are added on the Mechanics page. They don't log in.
              </p>
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setResetOpen(true)}
                  className="inline-flex items-center gap-3 rounded-xl border border-[#e52d2d] bg-[#fdf0f0] px-8 py-3.5 text-sm font-semibold text-[#c62828] hover:bg-[#fde2e2]"
                >
                  <RotateCcwKey size={18} aria-hidden="true" />
                  Reset Password
                </button>
              </div>
            </>
          )}
        </StaffSection>

        {/* Audit line and actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5e7eb] bg-white px-5 py-4">
          <AuditLine audit={member.audit} />
          <p role="status" className="text-sm font-semibold text-[#15803d] empty:hidden">
            {editing ? "" : savedMessage}
          </p>
          {editing && (
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={stopEditing} className={secondaryButton}>
                Cancel
              </button>
              <button type="submit" className={primaryButton}>
                <Save size={18} aria-hidden="true" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </form>

      {resetOpen && (
        <ResetPasswordDialog name={name} onClose={() => setResetOpen(false)} />
      )}
    </div>
  );
}
