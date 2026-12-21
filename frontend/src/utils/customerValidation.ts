import {
  findCustomerByPhone,
  findVehicleByPlate,
  findVehicleByVin,
  getCustomerById,
} from "../mocks/customersData";
import type { FuelType, Transmission } from "../types/operations";
import { fullName } from "./formatters";
import { isValidEmail } from "./validation";

export interface PersonalFormValues {
  firstName: string;
  lastName: string;
  phoneLocal: string; // 9 digits after +94, e.g. "77 123 4567"
  email: string;
  street: string;
  city: string;
}

export interface VehicleFormValues {
  plateNo: string;
  make: string;
  model: string;
  year: string;
  engineType: string;
  vin: string;
  fuelType: FuelType;
  transmission: Transmission;
}

export interface WalkInFormValues extends PersonalFormValues {
  vehicles: VehicleFormValues[];
}

export interface DuplicateOwner {
  id: string;
  name: string;
}

export interface PersonalFieldErrors {
  firstName?: string;
  lastName?: string;
  phoneLocal?: string;
  duplicatePhoneOwner?: DuplicateOwner;
  email?: string;
}

export interface VehicleFieldErrors {
  plateNo?: string;
  duplicatePlateOwner?: DuplicateOwner;
  make?: string;
  model?: string;
  year?: string;
  vin?: string;
}

export interface WalkInFormErrors {
  personal: PersonalFieldErrors;
  vehicles: VehicleFieldErrors[];
}

export function normalizePhoneLocalDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("94") && digits.length === 11) return digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) return digits.slice(1);
  return digits;
}

export function toStoredPhone(phoneLocal: string): string {
  const digits = normalizePhoneLocalDigits(phoneLocal);
  return digits ? `+94${digits}` : "";
}

export function toLocalPhoneInput(storedPhone: string): string {
  const digits = normalizePhoneLocalDigits(storedPhone);
  if (digits.length !== 9) return storedPhone.replace(/^\+94\s*/, "");
  return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 9)}`;
}

export function validatePersonalFields(
  values: PersonalFormValues,
  existingCustomerId?: string
): PersonalFieldErrors {
  const errors: PersonalFieldErrors = {};

  if (!values.firstName.trim()) {
    errors.firstName = "First name is required";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Last name is required";
  }

  const digits = normalizePhoneLocalDigits(values.phoneLocal);
  if (!digits) {
    errors.phoneLocal = "Phone number is required";
  } else if (!/^7\d{8}$/.test(digits)) {
    errors.phoneLocal = "Enter a valid Sri Lankan mobile (9 digits starting with 7)";
  } else {
    const owner = findCustomerByPhone(`+94${digits}`, existingCustomerId);
    if (owner) {
      const ownerName = fullName(owner.firstName, owner.lastName);
      errors.phoneLocal = `This number belongs to ${ownerName} (${owner.id}).`;
      errors.duplicatePhoneOwner = { id: owner.id, name: ownerName };
    }
  }

  if (values.email.trim() && !isValidEmail(values.email)) {
    errors.email = "Enter a valid email address";
  }

  return errors;
}

export function validateVehicleDraft(
  vehicle: VehicleFormValues,
  options?: {
    existingVehicleId?: string;
    existingVin?: string;
    includePlateOwner?: boolean;
    otherPlatesInForm?: string[];
    otherVinsInForm?: string[];
  }
): VehicleFieldErrors {
  const errors: VehicleFieldErrors = {};
  const cleanPlate = vehicle.plateNo.trim().toUpperCase();
  const compactPlate = cleanPlate.replace(/\s+/g, "");

  if (!cleanPlate) {
    errors.plateNo = "Licence plate is required";
  } else {
    const existing = findVehicleByPlate(cleanPlate, options?.existingVehicleId);
    if (existing) {
      const owner = options?.includePlateOwner
        ? getCustomerById(existing.customerId)
        : undefined;
      if (owner) {
        const ownerName = fullName(owner.firstName, owner.lastName);
        errors.plateNo = `This plate is already registered to ${ownerName} (${owner.id}).`;
        errors.duplicatePlateOwner = { id: owner.id, name: ownerName };
      } else {
        errors.plateNo = `${cleanPlate} is already registered.`;
      }
    } else if (options?.otherPlatesInForm?.includes(compactPlate)) {
      errors.plateNo = `${cleanPlate} is duplicated in this form.`;
    }
  }

  if (!vehicle.make.trim()) {
    errors.make = "Make is required";
  }

  if (!vehicle.model.trim()) {
    errors.model = "Model is required";
  }

  if (vehicle.year.trim()) {
    const yearNum = Number(vehicle.year);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(yearNum) || yearNum < 1980 || yearNum > maxYear) {
      errors.year = `Enter a year between 1980 and ${maxYear}`;
    }
  }

  const cleanVin = vehicle.vin.trim().toUpperCase();
  if (cleanVin) {
    const unchangedExistingVin =
      options?.existingVin !== undefined &&
      cleanVin === options.existingVin.trim().toUpperCase();

    if (findVehicleByVin(cleanVin, options?.existingVehicleId)) {
      errors.vin = "This VIN is already registered.";
    } else if (options?.otherVinsInForm?.includes(cleanVin)) {
      errors.vin = "This VIN is duplicated in this form.";
    } else if (!unchangedExistingVin && !/^[A-Z0-9]{17}$/.test(cleanVin)) {
      errors.vin = "VIN must be 17 letters or digits";
    }
  }

  return errors;
}

export function hasVehicleErrors(errors: VehicleFieldErrors): boolean {
  return Boolean(
    errors.plateNo || errors.make || errors.model || errors.year || errors.vin
  );
}

export function validateWalkInForm(
  values: WalkInFormValues,
  existingCustomerId?: string
): WalkInFormErrors {
  const personal = validatePersonalFields(values, existingCustomerId);

  const vehicles = values.vehicles.map((vehicle, index) => {
    const otherPlatesInForm = values.vehicles
      .filter((_, i) => i !== index)
      .map((v) => v.plateNo.replace(/\s+/g, "").toUpperCase())
      .filter(Boolean);

    const otherVinsInForm = values.vehicles
      .filter((_, i) => i !== index)
      .map((v) => v.vin.replace(/\s+/g, "").toUpperCase())
      .filter(Boolean);

    return validateVehicleDraft(vehicle, {
      otherPlatesInForm,
      otherVinsInForm,
    });
  });

  return { personal, vehicles };
}

export function hasWalkInFormErrors(errors: WalkInFormErrors): boolean {
  const hasPersonal = Boolean(
    errors.personal.firstName ||
      errors.personal.lastName ||
      errors.personal.phoneLocal ||
      errors.personal.email
  );
  const hasVehicles = errors.vehicles.some((v) => hasVehicleErrors(v));
  return hasPersonal || hasVehicles;
}