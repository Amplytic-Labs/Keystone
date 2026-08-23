import type {
  Currency,
  Department,
  ImportedEmployee,
  PayFrequency,
  WelcomeChecklistItem,
} from "./types";

export const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Retail",
  "Manufacturing",
  "Consulting",
  "Other",
];

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "200+"];

export const PRESET_DEPARTMENTS = [
  "Engineering",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Support",
];

export const PAY_FREQUENCIES: PayFrequency[] = [
  { value: "weekly", label: "Weekly", description: "Every Friday" },
  { value: "biweekly", label: "Bi-weekly", description: "Every other Friday" },
  { value: "semimonthly", label: "Semi-monthly", description: "1st & 15th" },
  { value: "monthly", label: "Monthly", description: "End of month" },
];

export const CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "\u20AC", name: "Euro" },
  { code: "GBP", symbol: "\u00A3", name: "British Pound" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

export const MOCK_IMPORTED_EMPLOYEES: ImportedEmployee[] = [
  {
    id: 1,
    firstName: "Sarah",
    lastName: "Chen",
    email: "sarah.chen@company.com",
    department: "Engineering",
    role: "Senior Developer",
  },
  {
    id: 2,
    firstName: "Marcus",
    lastName: "Johnson",
    email: "marcus.j@company.com",
    department: "Marketing",
    role: "Marketing Manager",
  },
  {
    id: 3,
    firstName: "Elena",
    lastName: "Rodriguez",
    email: "elena.r@company.com",
    department: "Sales",
    role: "Account Executive",
  },
  {
    id: 4,
    firstName: "James",
    lastName: "Wilson",
    email: "james.w@company.com",
    department: "Finance",
    role: "Financial Analyst",
  },
  {
    id: 5,
    firstName: "Aisha",
    lastName: "Patel",
    email: "aisha.p@company.com",
    department: "HR",
    role: "HR Specialist",
  },
];

export const WELCOME_CHECKLIST: WelcomeChecklistItem[] = [
  { label: "Complete your company profile", done: true },
  { label: "Set up payroll configuration", done: true },
  { label: "Add your first employees", done: false },
  { label: "Configure benefits and policies", done: false },
  { label: "Invite team members", done: false },
];

export const TOTAL_STEPS = 6;

export const SUGGESTED_PAY_DATES = [
  "Fri, Apr 18",
  "Wed, Apr 30",
  "Fri, May 2",
  "Thu, May 15",
  "Fri, May 16",
  "Fri, May 23",
  "Fri, May 30",
  "Mon, Jun 2",
];

export const STEP_INFO: Record<number, { title: string; subtitle: string }> = {
  1: { title: "Company Basics", subtitle: "Tell us about your organization" },
  2: { title: "Admin Account", subtitle: "Set up the main administrator" },
  3: { title: "Departments", subtitle: "Organize your team structure" },
  4: { title: "Pay Schedule", subtitle: "Configure payroll settings" },
  5: { title: "Employees", subtitle: "Import existing or start fresh" },
  6: { title: "", subtitle: "" },
};
