import type { CompletedWork, Mechanic, MechanicAssignment } from "../types/mechanic";
import { toISODateString } from "../utils/date";

// Mock mechanics used until Spring Boot API integration

/** Date some days before today, so the demo data never looks old. */
function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toISODateString(date);
}

const created = (joinedDate: string) => ({
  createdBy: "Kasun Perera",
  createdAt: `${joinedDate}T09:00:00`,
});

export const mockMechanics: Mechanic[] = [
  { id: "MEC-0001", name: "Sunil Bandara", phone: "+94712345678", specialization: "Engine & Diagnostics Technician", level: "Lead / Senior", joinedDate: "2020-03-05", active: true, jobsDone: 310, jobsThisMonth: 12, jobsLastMonth: 11, timeVsEstimate: -6, liveAssists: 9, audit: created("2020-03-05") },
  { id: "MEC-0002", name: "Ruwan Jayasinghe", phone: "+94779876543", specialization: "Auto Electrician", level: "Mechanic", joinedDate: "2022-01-10", active: true, jobsDone: 142, jobsThisMonth: 8, jobsLastMonth: 7, timeVsEstimate: -2, liveAssists: 4, audit: created("2022-01-10") },
  { id: "MEC-0003", name: "Tharindu Silva", phone: "+94763456712", specialization: "General Mechanic", level: "Mechanic", joinedDate: "2023-05-18", active: true, jobsDone: 87, jobsThisMonth: 6, jobsLastMonth: 6, timeVsEstimate: 4, liveAssists: 0, audit: created("2023-05-18") },
  { id: "MEC-0004", name: "Kamal Fernando", phone: "+94756682204", specialization: "General Mechanic", level: "Lead / Senior", joinedDate: "2021-11-20", active: true, jobsDone: 285, jobsThisMonth: 10, jobsLastMonth: 9, timeVsEstimate: -4, liveAssists: 6, audit: created("2021-11-20") },
  { id: "MEC-0005", name: "Nuwan Rathnayake", phone: "+94704127788", specialization: "Engine & Diagnostics Technician", level: "Mechanic", joinedDate: "2024-02-03", active: true, jobsDone: 54, jobsThisMonth: 5, jobsLastMonth: 4, timeVsEstimate: 0, liveAssists: 11, audit: created("2024-02-03") },
  { id: "MEC-0006", name: "Asanka Wijesinghe", phone: "+94782334091", specialization: "Auto Electrician", level: "Junior / Apprentice", joinedDate: "2023-09-12", active: true, jobsDone: 98, jobsThisMonth: 4, jobsLastMonth: 4, timeVsEstimate: 7, liveAssists: 0, audit: created("2023-09-12") },
  { id: "MEC-0007", name: "Dinesh Gunasekara", phone: "+94725903316", specialization: "General Mechanic", level: "Mechanic", joinedDate: "2022-04-18", active: false, jobsDone: 21, jobsThisMonth: 0, jobsLastMonth: 0, timeVsEstimate: 3, liveAssists: 0, audit: created("2022-04-18") },
  { id: "MEC-0008", name: "Chamara Peiris", phone: "+94715540982", specialization: "Hybrid & EV Technician", level: "Junior / Apprentice", joinedDate: "2026-11-16", active: true, jobsDone: 1, jobsThisMonth: 1, jobsLastMonth: 0, timeVsEstimate: 5, liveAssists: 0, audit: created("2026-11-16") },
];

export const mockAssignments: MechanicAssignment[] = [
  { mechanicId: "MEC-0001", reference: "JC-0142", taskNo: 1, vehicle: "Toyota Axio · WP CAM-6821", work: "Engine Oil & Filter Change", assignedBy: "Nimal Silva", assignedAt: `${daysAgo(0)}T09:20:00` },
  { mechanicId: "MEC-0002", reference: "JC-0142", taskNo: 2, vehicle: "Toyota Axio · WP CAM-6821", work: "Battery & Alternator Check", assignedBy: "Nimal Silva", assignedAt: `${daysAgo(0)}T09:25:00` },
  { mechanicId: "MEC-0005", reference: "LAS-0087", vehicle: "Suzuki Alto · CBB-1920", work: "Live assist: engine won't start", assignedBy: "Harini Gunasekara", assignedAt: `${daysAgo(0)}T10:05:00` },
];

export const mockCompletedWork: CompletedWork[] = [
  { mechanicId: "MEC-0001", reference: "JC-0138", taskNo: 2, vehicle: "Honda Fit · CAD-2201", work: "Engine Tune-up", estHours: 2, actualHours: 1.8, completedAt: daysAgo(1) },
  { mechanicId: "MEC-0001", reference: "LAS-0081", vehicle: "Nissan March · KJ-7712", work: "Live assist: overheating", actualHours: 0.4, completedAt: daysAgo(2) },
  { mechanicId: "MEC-0001", reference: "JC-0135", taskNo: 1, vehicle: "Toyota Premio · CAA-9090", work: "Timing Belt Replacement", estHours: 3, actualHours: 3.2, completedAt: daysAgo(4) },
  { mechanicId: "MEC-0001", reference: "JC-0129", taskNo: 1, vehicle: "Toyota Vitz · CAB-4521", work: "Engine Diagnostics Scan", estHours: 1, actualHours: 0.8, completedAt: daysAgo(8) },
  { mechanicId: "MEC-0001", reference: "JC-0124", taskNo: 3, vehicle: "Suzuki Wagon R · CAF-2201", work: "Spark Plug Replacement", estHours: 1, actualHours: 1, completedAt: daysAgo(12) },
  { mechanicId: "MEC-0002", reference: "JC-0137", taskNo: 1, vehicle: "Honda Vezel · CAE-7745", work: "Battery Replacement", estHours: 0.5, actualHours: 0.5, completedAt: daysAgo(2) },
  { mechanicId: "MEC-0002", reference: "JC-0131", taskNo: 2, vehicle: "Toyota Prius · CAG-3308", work: "Headlight Wiring Repair", estHours: 1.5, actualHours: 1.4, completedAt: daysAgo(6) },
  { mechanicId: "MEC-0003", reference: "JC-0136", taskNo: 1, vehicle: "Toyota Vitz · CAB-4521", work: "Brake Pad Replacement", estHours: 1.5, actualHours: 1.6, completedAt: daysAgo(3) },
  { mechanicId: "MEC-0004", reference: "JC-0138", taskNo: 1, vehicle: "Honda Fit · CAD-2201", work: "Full Service", estHours: 2.5, actualHours: 2.3, completedAt: daysAgo(1) },
  { mechanicId: "MEC-0004", reference: "JC-0133", taskNo: 1, vehicle: "Nissan Leaf · CAH-1182", work: "Suspension Bush Replacement", estHours: 3, actualHours: 2.9, completedAt: daysAgo(5) },
  { mechanicId: "MEC-0005", reference: "LAS-0084", vehicle: "Toyota Aqua · CAK-6650", work: "Live assist: warning light", actualHours: 0.3, completedAt: daysAgo(1) },
  { mechanicId: "MEC-0006", reference: "JC-0134", taskNo: 2, vehicle: "Suzuki Alto · CBB-1920", work: "Horn Replacement", estHours: 0.5, actualHours: 0.6, completedAt: daysAgo(5) },
  { mechanicId: "MEC-0008", reference: "JC-0132", taskNo: 1, vehicle: "Toyota Prius · CAG-3308", work: "Hybrid Battery Fan Cleaning", estHours: 1, actualHours: 1.05, completedAt: daysAgo(6) },
];
