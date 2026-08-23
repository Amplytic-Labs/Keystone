import type {
  ActionItem,
  Employee,
  FilterType,
  MockDocument,
} from "./types";

export const EMPLOYEES: Employee[] = [
  {
    id: 1,
    employeeId: "EMP-0042",
    name: "Sarah Kim",
    role: "Senior Engineer",
    department: "Engineering",
    status: "active",
    initials: "SK",
    avatarColor: "#FF5A1F",
    salary: 95000,
    salaryDisplay: "$95,000/year",
    grade: "L5",
    joinDate: "Jan 15, 2022",
    email: "sarah.kim@keystone.app",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
  },
  {
    id: 2,
    employeeId: "EMP-0087",
    name: "Marcus Chen",
    role: "Product Designer",
    department: "Design",
    status: "active",
    initials: "MC",
    avatarColor: "#0E0F0C",
    salary: 85000,
    salaryDisplay: "$85,000/year",
    grade: "L4",
    joinDate: "Mar 22, 2022",
    email: "marcus.chen@keystone.app",
    phone: "+1 (555) 234-5678",
    location: "San Francisco, CA",
  },
  {
    id: 3,
    employeeId: "EMP-0012",
    name: "Emily Rodriguez",
    role: "Engineering Manager",
    department: "Engineering",
    status: "active",
    initials: "ER",
    avatarColor: "#FF5A1F",
    salary: 130000,
    salaryDisplay: "$130,000/year",
    grade: "L6",
    joinDate: "Aug 10, 2020",
    email: "emily.rodriguez@keystone.app",
    phone: "+1 (555) 345-6789",
    location: "Austin, TX",
  },
  {
    id: 4,
    employeeId: "EMP-0156",
    name: "David Park",
    role: "Sales Representative",
    department: "Sales",
    status: "active",
    initials: "DP",
    avatarColor: "#0E0F0C",
    salary: 65000,
    salaryDisplay: "$65,000 + commission",
    grade: "L3",
    joinDate: "Jun 01, 2023",
    email: "david.park@keystone.app",
    phone: "+1 (555) 456-7890",
    location: "New York, NY",
  },
  {
    id: 5,
    employeeId: "EMP-0023",
    name: "Lisa Wang",
    role: "HR Specialist",
    department: "Human Resources",
    status: "on-leave",
    initials: "LW",
    avatarColor: "#8A8A82",
    salary: 58000,
    salaryDisplay: "$58,000/year",
    grade: "L3",
    joinDate: "Sep 15, 2021",
    email: "lisa.wang@keystone.app",
    phone: "+1 (555) 567-8901",
    location: "Remote",
  },
  {
    id: 6,
    employeeId: "EMP-0198",
    name: "James Wilson",
    role: "Developer",
    department: "Engineering",
    status: "probation",
    initials: "JW",
    avatarColor: "#FF5A1F",
    salary: 75000,
    salaryDisplay: "$75,000/year",
    grade: "L3",
    joinDate: "Nov 01, 2024",
    email: "james.wilson@keystone.app",
    phone: "+1 (555) 678-9012",
    location: "Seattle, WA",
  },
];

export const FILTER_TABS: { label: string; value: FilterType }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "On Leave", value: "on-leave" },
  { label: "Probation", value: "probation" },
];

export const SALARY_REASONS = [
  "Annual Review",
  "Promotion",
  "Market Adjustment",
  "Correction",
  "Retention Bonus",
  "Other",
];

export const POSITIONS = [
  "Junior Developer",
  "Developer",
  "Senior Developer",
  "Senior Engineer",
  "Tech Lead",
  "Engineering Manager",
  "Director of Engineering",
];

export const GRADES = ["L1", "L2", "L3", "L4", "L5", "L6", "L7"];

export const DEPARTMENTS = [
  "Engineering",
  "Design",
  "Product",
  "Marketing",
  "Sales",
  "Human Resources",
  "Finance",
  "Operations",
];

export const EMPLOYMENT_STATUSES = [
  "Active",
  "Probation",
  "Notice Period",
  "Inactive",
  "Terminated",
];

export const TERMINATION_REASONS = [
  "Resignation",
  "Performance",
  "Restructuring",
  "Misconduct",
  "Retirement",
  "End of Contract",
  "Other",
];

export const ACTION_ITEMS: ActionItem[] = [
  { iconName: "edit-3", label: "Edit Profile", action: "edit-profile", variant: "default" },
  { iconName: "dollar-sign", label: "Change Salary/Pay", action: "change-salary", variant: "default" },
  { iconName: "award", label: "Promote Employee", action: "promote", variant: "success" },
  { iconName: "shuffle", label: "Transfer / Demote", action: "transfer-demote", variant: "default" },
  { iconName: "user", label: "Change Status", action: "status-change", variant: "default" },
  { iconName: "file-text", label: "Manage Documents", action: "documents", variant: "default" },
];

export const MOCK_DOCUMENTS: MockDocument[] = [
  {
    name: "Employment Contract.pdf",
    date: "Jan 15, 2022",
    status: "valid",
    expiry: "Jan 15, 2027",
  },
  {
    name: "NDA Agreement.pdf",
    date: "Jan 15, 2022",
    status: "valid",
    expiry: "Indefinite",
  },
  {
    name: "AWS Certification.pdf",
    date: "Mar 20, 2024",
    status: "expiring",
    expiry: "Mar 20, 2025",
  },
  {
    name: "ID Verification.pdf",
    date: "Jan 10, 2022",
    status: "valid",
    expiry: "Jan 10, 2027",
  },
];

export const STATUS_META: Record<
  Employee["status"],
  { color: string; bgColor: string; text: string }
> = {
  active: { color: "#22C55E", bgColor: "rgba(34, 197, 94, 0.15)", text: "Active" },
  "on-leave": { color: "#FF5A1F", bgColor: "rgba(255, 90, 31, 0.15)", text: "On Leave" },
  probation: { color: "#EAB308", bgColor: "rgba(234, 179, 8, 0.15)", text: "Probation" },
};
