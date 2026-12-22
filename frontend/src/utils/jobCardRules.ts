import type { JobCard } from "../types/operations";

export function isJobCardEditable(job: JobCard): boolean {
  return job.status === "Open" || job.status === "In progress";
}

export function unfinishedTaskCount(job: JobCard): number {
  return job.tasks.filter((t) => t.status !== "Completed").length;
}

export function canCompleteJob(job: JobCard): boolean {
  if (!isJobCardEditable(job)) return false;
  if (job.tasks.length === 0) return false;
  return unfinishedTaskCount(job) === 0;
}

export function canCreateInvoice(job: JobCard): boolean {
  return job.status === "Completed";
}