import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Contact, Save, ShieldCheck, UserRound } from "lucide-react";
import StaffField, { type StaffFieldChange } from "../../components/staff/StaffField";
import StaffPhoto from "../../components/staff/StaffPhoto";
import StaffSection from "../../components/staff/StaffSection";
import TemporaryPasswordField from "../../components/staff/TemporaryPasswordField";
import { primaryButton, secondaryButton } from "../../components/staff/staffStyles";
import { ROUTES } from "../../constants/routes";
import useStaff from "../../hooks/useStaff";
import { addStaffMember } from "../../mocks/staffStore";
import {
  EMPTY_STAFF_FORM,
  toStaffData,
  validateStaffForm,
  type StaffFormErrors,
} from "../../utils/staffRules";
import { generateTemporaryPassword } from "../../utils/temporaryPassword";

/** Add a staff member (A09.02). */
export default function AddStaffPage() {
  const navigate = useNavigate();
  const { staff } = useStaff();
  const [values, setValues] = useState(EMPTY_STAFF_FORM);
  const [errors, setErrors] = useState<StaffFormErrors>({});
  // Goes to the API with the new account once the backend is connected
  const [password, setPassword] = useState(generateTemporaryPassword);

  const handleChange: StaffFieldChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validateStaffForm(values, staff);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      document.getElementById(`staff-${firstError}`)?.focus();
      return;
    }
    addStaffMember(toStaffData(values));
    navigate(ROUTES.STAFF);
  }

  const field = { values, errors, onChange: handleChange };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-h-full bg-[#f5f7fb] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-md">
          <h1 className="text-xl font-semibold text-[#111827]">Add New Staff Member</h1>
          <p className="mt-0.5 text-sm text-[#566174]">
            Enter details to register a new employee in the Vehicle Service Center
            system. All fields marked with * are mandatory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to={ROUTES.STAFF} className={secondaryButton}>
            Cancel
          </Link>
          <button type="submit" className={primaryButton}>
            <Save size={18} aria-hidden="true" />
            Save Staff Member
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8">
        <div className="grid items-start justify-items-center gap-8 md:grid-cols-[200px_1fr] md:justify-items-stretch">
          <div className="flex justify-center">
            <StaffPhoto
              shape="round"
              imageUrl={values.avatarUrl}
              onChange={(avatarUrl) => setValues((prev) => ({ ...prev, avatarUrl }))}
            />
          </div>
          <div className="w-full">
            <StaffSection title="Personal Information" icon={UserRound}>
              <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
                <StaffField name="firstName" {...field} />
                <StaffField name="lastName" {...field} />
                <StaffField name="dateOfBirth" {...field} />
                <StaffField name="gender" {...field} />
              </div>
            </StaffSection>
          </div>
        </div>

        <StaffSection title="Contact Details" icon={Contact}>
          <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
            <StaffField name="email" {...field} />
            <StaffField name="phone" {...field} />
            <StaffField name="address" {...field} />
          </div>
        </StaffSection>

        <StaffSection title="Employment Information" icon={BriefcaseBusiness}>
          <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            <StaffField name="jobTitle" {...field} />
            <StaffField name="joinedDate" {...field} />
          </div>
        </StaffSection>

        <StaffSection title="System Access & Permissions" icon={ShieldCheck}>
          <div className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
            <TemporaryPasswordField value={password} onChange={setPassword} />
            <div className="grid gap-5">
              <StaffField name="systemRole" {...field} />
              <StaffField name="status" {...field} />
            </div>
          </div>
          <p className="mt-5 text-xs text-[#6b7280]">
            Mechanics are added on the Mechanics page. They don't log in.
          </p>
        </StaffSection>
      </div>
    </form>
  );
}
