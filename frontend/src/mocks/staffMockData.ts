import dasunPhoto from "../assets/images/staff-dasun-perera.jpg";
import {
  PERMISSIONS,
  type Gender,
  type RoleDefinition,
  type StaffMember,
  type SystemRole,
} from "../types/staff";
import { toISODateString } from "../utils/date";

// Mock staff data used until Spring Boot API integration

/** Local date-time some days before today, so "Today" stays true in the demo. */
function daysAgo(days: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return `${toISODateString(date)}T${time}:00`;
}

function member(
  number: number,
  name: [first: string, last: string],
  jobTitle: string,
  systemRole: SystemRole,
  phone: string,
  joinedDate: string,
  lastLoginAt: string,
  gender: Gender,
  counts: [jobCards: number, customers: number],
  extra: Partial<StaffMember> = {}
): StaffMember {
  return {
    id: `STF-${String(number).padStart(3, "0")}`,
    firstName: name[0],
    lastName: name[1],
    email: `${name[0].toLowerCase()}@autocare.lk`,
    phone,
    jobTitle,
    systemRole,
    joinedDate,
    status: "active",
    lastLoginAt,
    gender,
    jobCardCount: counts[0],
    customerCount: counts[1],
    audit: { createdBy: "Kasun Perera", createdAt: `${joinedDate}T09:00:00` },
    ...extra,
  };
}

export const mockStaff: StaffMember[] = [
  member(1, ["Amal", "Udayanga"], "Service Manager", "Administrator", "+94771112233", "2020-02-10", daysAgo(0, "08:42"), "Male", [842, 260]),
  member(2, ["Kasun", "Perera"], "Operations Manager", "Administrator", "+94771234501", "2020-02-10", daysAgo(0, "08:15"), "Male", [615, 204]),
  member(3, ["Nimali", "Fernando"], "Service Manager", "Service Manager", "+94712345602", "2020-07-06", daysAgo(0, "08:30"), "Female", [930, 288]),
  member(4, ["Nimal", "Silva"], "Service Advisor", "Service Advisor", "+94712223344", "2021-06-01", daysAgo(0, "09:05"), "Male", [512, 187]),
  member(5, ["Ruwan", "Jayawardena"], "Senior Cashier", "Cashier", "+94763334402", "2021-08-16", daysAgo(0, "08:05"), "Male", [0, 340]),
  member(6, ["Dilani", "Wickramasinghe"], "HR Manager", "Administrator", "+94755556603", "2021-11-01", daysAgo(1, "16:45"), "Female", [0, 0]),
  member(7, ["Sanduni", "Dias"], "Service Advisor", "Service Advisor", "+94753334455", "2022-03-14", daysAgo(1, "17:30"), "Female", [430, 165]),
  member(8, ["Chathura", "Bandara"], "Assistant Store Keeper", "Store Keeper", "+94702223304", "2022-05-09", daysAgo(0, "08:20"), "Male", [0, 0]),
  member(9, ["Kavindu", "Rajapaksha"], "Store Keeper", "Store Keeper", "+94704445566", "2022-08-22", daysAgo(0, "07:58"), "Male", [0, 0]),
  member(10, ["Harini", "Gunasekara"], "Support Officer", "Customer Support Officer", "+94776667705", "2022-10-03", daysAgo(0, "09:12"), "Female", [0, 221]),
  member(11, ["Pradeep", "Kumara"], "Service Advisor", "Service Advisor", "+94718889906", "2022-11-14", daysAgo(2, "15:10"), "Male", [365, 142]),
  member(12, ["Tharushi", "Perera"], "Cashier", "Cashier", "+94785556677", "2023-01-09", daysAgo(0, "08:10"), "Female", [0, 276]),
  member(13, ["Sachini", "Herath"], "Support Officer", "Customer Support Officer", "+94724445507", "2023-04-24", daysAgo(0, "08:55"), "Female", [0, 198]),
  member(14, ["Lahiru", "Senanayake"], "Workshop Manager", "Service Manager", "+94773335508", "2023-08-07", daysAgo(0, "07:50"), "Male", [488, 120]),
  member(15, ["Hasitha", "Jayasuriya"], "Service Advisor", "Service Advisor", "+94766667788", "2023-11-20", "2026-08-30T11:20:00", "Male", [210, 84], { status: "inactive" }),
  member(16, ["Ishani", "Ratnayake"], "Cashier", "Cashier", "+94711114409", "2024-02-12", daysAgo(3, "13:25"), "Female", [0, 154]),
  member(17, ["Nuwan", "Abeysekara"], "Store Assistant", "Store Keeper", "+94757778810", "2024-05-20", daysAgo(0, "08:02"), "Male", [0, 0]),
  member(18, ["Dasun", "Perera"], "Auto Electrical Engineer", "Service Manager", "+94774589602", "2019-05-21", daysAgo(0, "08:42"), "Male", [1248, 312], {
    email: "dasunperera@gmail.com",
    dateOfBirth: "1997-07-12",
    address: "Maradana, Colombo 10",
    avatarUrl: dasunPhoto,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-16T10:05:00",
      updatedBy: "Nimali Fernando",
      updatedAt: "2026-12-17T14:30:00",
    },
  }),
  member(19, ["Madhavi", "Liyanage"], "Service Advisor", "Service Advisor", "+94782221111", "2024-09-02", daysAgo(0, "09:01"), "Female", [176, 90]),
  member(20, ["Tharindu", "Weerasinghe"], "Support Officer", "Customer Support Officer", "+94729990012", "2025-01-20", "2026-10-11T10:40:00", "Male", [0, 61], { status: "inactive" }),
  member(21, ["Oshadi", "Karunaratne"], "Support Officer", "Customer Support Officer", "+94765554413", "2025-06-16", daysAgo(1, "14:05"), "Female", [0, 73]),
  member(22, ["Gayan", "Dissanayake"], "Service Advisor", "Service Advisor", "+94703332214", "2025-10-06", daysAgo(0, "08:48"), "Male", [58, 31]),
  member(23, ["Rashmi", "Edirisinghe"], "Cashier", "Cashier", "+94719998815", "2026-10-12", daysAgo(0, "08:22"), "Female", [0, 40]),
  member(24, ["Ishara", "Madushani"], "Service Advisor", "Service Advisor", "+94727778899", "2026-12-04", daysAgo(0, "09:20"), "Female", [6, 5]),
];

export const mockRoles: RoleDefinition[] = [
  {
    name: "Administrator",
    description: "Full access: staff, roles, settings and all reports.",
    permissions: PERMISSIONS.map((permission) => permission.id),
  },
  {
    name: "Service Manager",
    description: "Runs the workshop and approves job completion.",
    permissions: [
      "JOBCARD_ASSIGN_MECHANIC",
      "LIVE_ASSIST_ASSIGN_MECHANIC",
      "JOBCARD_COMPLETE",
      "BOOKING_MANAGE",
      "CATALOGUE_MANAGE",
      "CUSTOM_PACKAGE_PRICE",
      "PACKAGE_SELL",
      "SUPPORT_MANAGE",
    ],
  },
  {
    name: "Service Advisor",
    description: "Handles customers, vehicles, bookings and job cards at the front desk.",
    permissions: ["JOBCARD_ASSIGN_MECHANIC", "BOOKING_MANAGE", "PACKAGE_SELL"],
  },
  {
    name: "Cashier",
    description: "Handles invoices, payments and the daily cash report.",
    permissions: ["INVOICE_MANAGE", "PACKAGE_SELL"],
  },
  {
    name: "Store Keeper",
    description: "Manages inventory and issues parts to job cards.",
    permissions: ["INVENTORY_MANAGE"],
  },
  {
    name: "Customer Support Officer",
    description: "Handles support tickets and hands Live Assist calls to a mechanic.",
    permissions: ["LIVE_ASSIST_ASSIGN_MECHANIC", "SUPPORT_MANAGE"],
  },
];
