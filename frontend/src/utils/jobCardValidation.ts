import { getJobCardsByVehicle } from "../mocks/jobCardsData";
import type { Priority } from "../types/operations";

export interface NewJobCardValues {
  customerId: string;
  vehicleId: string;
  mileageKm: string;
  fuelLevel: number;
  issue: string;
  priority: Priority;
  leadMechanic: string;
  serviceIds: string[];
}

export interface NewJobCardErrors {
  customerId?: string;
  vehicleId?: string;
  mileageKm?: string;
  issue?: string;
}

export function getLastRecordedMileage(vehicleId: string): number | null {
  if (!vehicleId) return null;
  const jobs = getJobCardsByVehicle(vehicleId);
  if (jobs.length === 0) return null;
  return Math.max(...jobs.map((j) => j.mileageKm));
}

export function validateNewJobCard(
  values: NewJobCardValues,
  lastRecordedMileage?: number | null
): NewJobCardErrors {
  const errors: NewJobCardErrors = {};

  if (!values.customerId) {
    errors.customerId = "Select a customer.";
  }

  if (!values.vehicleId) {
    errors.vehicleId = "Select a vehicle.";
  }

  const rawMileage = values.mileageKm.trim();
  const mileageNum = Number(rawMileage);
  if (!rawMileage) {
    errors.mileageKm = "Mileage is required.";
  } else if (!Number.isInteger(mileageNum) || mileageNum < 0) {
    errors.mileageKm = "Enter a valid whole number for mileage.";
  } else if (
    lastRecordedMileage !== null &&
    lastRecordedMileage !== undefined &&
    mileageNum < lastRecordedMileage
  ) {
    errors.mileageKm = `Mileage cannot be lower than last recorded (${lastRecordedMileage.toLocaleString()} km).`;
  }

  if (!values.issue.trim()) {
    errors.issue = "Issue description is required.";
  }

  return errors;
}

export function hasNewJobCardErrors(errors: NewJobCardErrors): boolean {
  return Boolean(
    errors.customerId || errors.vehicleId || errors.mileageKm || errors.issue
  );
}