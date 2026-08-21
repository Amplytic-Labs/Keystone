import type {
  CompanyLocation,
  Department,
  DocumentPolicy,
  Holiday,
  TimeOffPolicy,
  WeekDay,
  WorkingDays,
} from "./types";

export const DEPARTMENTS: Department[] = [
  { id: "1", name: "Engineering", head: "Emily Rodriguez", employeeCount: 15, color: "#3B82F6" },
  { id: "2", name: "Design", head: "Marcus Chen", employeeCount: 6, color: "#8B5CF6" },
  { id: "3", name: "Marketing", head: "Sarah Kim", employeeCount: 5, color: "#EC4899" },
  { id: "4", name: "Sales", head: "David Park", employeeCount: 8, color: "#F59E0B" },
  { id: "5", name: "Human Resources", head: "Lisa Wang", employeeCount: 3, color: "#10B981" },
  { id: "6", name: "Finance", head: "James Wilson", employeeCount: 4, color: "#06B6D4" },
  { id: "7", name: "Operations", head: "Priya Patel", employeeCount: 4, color: "#F97316" },
  { id: "8", name: "Support", head: "Alex Thompson", employeeCount: 2, color: "#84CC16" },
];

export const LOCATIONS: CompanyLocation[] = [
  {
    id: "1",
    name: "Headquarters",
    address: "123 Tech Street, San Francisco, CA 94102",
    isPrimary: true,
    employeeCount: 35,
    phone: "+1 (555) 123-4567",
  },
  {
    id: "2",
    name: "New York Office",
    address: "456 Broadway, New York, NY 10013",
    isPrimary: false,
    employeeCount: 8,
  },
  {
    id: "3",
    name: "Remote",
    address: "Worldwide remote employees",
    isPrimary: false,
    employeeCount: 4,
  },
];

export const HOLIDAYS: Holiday[] = [
  { id: "1", name: "New Year's Day", date: "Jan 1" },
  { id: "2", name: "Martin Luther King Jr. Day", date: "Jan 19" },
  { id: "3", name: "Presidents' Day", date: "Feb 16" },
  { id: "4", name: "Memorial Day", date: "May 25" },
  { id: "5", name: "Independence Day", date: "Jul 4" },
  { id: "6", name: "Labor Day", date: "Sep 7" },
  { id: "7", name: "Thanksgiving", date: "Nov 26" },
  { id: "8", name: "Day after Thanksgiving", date: "Nov 27" },
  { id: "9", name: "Christmas", date: "Dec 25" },
];

export const TIME_OFF_POLICIES: TimeOffPolicy[] = [
  { id: "1", name: "Annual Leave", days: 20, period: "/year", details: "Accrues monthly" },
  { id: "2", name: "Sick Leave", days: 10, period: "/year", details: "Unlimited carryover" },
  { id: "3", name: "Personal Days", days: 3, period: "/year", details: "" },
  { id: "4", name: "Maternity Leave", days: 12, period: " weeks paid", details: "" },
  { id: "5", name: "Paternity Leave", days: 2, period: " weeks paid", details: "" },
];

export const INITIAL_DOCUMENT_POLICIES: DocumentPolicy[] = [
  { id: "1", name: "ID Verification Required", enabled: true, description: "All new hires must provide valid ID" },
  { id: "2", name: "Background Checks", enabled: true, description: "Required for all positions" },
  { id: "3", name: "NDA Required", enabled: true, description: "Non-disclosure agreement mandatory" },
  { id: "4", name: "Non-compete", enabled: false, description: "Restrictive covenant agreement" },
];

export const WEEK_DAYS: WeekDay[] = [
  { key: "mon", label: "Mon", defaultOn: true },
  { key: "tue", label: "Tue", defaultOn: true },
  { key: "wed", label: "Wed", defaultOn: true },
  { key: "thu", label: "Thu", defaultOn: true },
  { key: "fri", label: "Fri", defaultOn: true },
  { key: "sat", label: "Sat", defaultOn: false },
  { key: "sun", label: "Sun", defaultOn: false },
];

export const INITIAL_WORKING_DAYS: WorkingDays = {
  mon: true,
  tue: true,
  wed: true,
  thu: true,
  fri: true,
  sat: false,
  sun: false,
};

export const DEPARTMENT_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F59E0B",
  "#10B981",
  "#06B6D4",
  "#F97316",
  "#84CC16",
];

export const COMPANY_INFO_DEFAULTS = {
  companyName: "Keystone Technologies Inc.",
  regNumber: "US-CA-2024-78234",
  foundedDate: "March 15, 2018",
  website: "https://keystonehq.com",
  address: "123 Tech Street\nSan Francisco, CA 94102\nUnited States",
  phone: "+1 (555) 987-6543",
  email: "contact@keystonehq.com",
  startTime: "09:00",
  endTime: "17:30",
  timezone: "America/Los_Angeles (PST)",
  breakDuration: "60 min",
  industry: "Technology / SaaS",
  companySize: "51-200 employees",
};
