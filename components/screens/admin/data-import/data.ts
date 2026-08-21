export type Step = "select" | "upload" | "preview" | "summary" | "complete";

export type ImportType = {
  id: string;
  title: string;
  description: string;
  fields: string[];
  emoji: string;
  iconName: "users" | "briefcase" | "dollar-sign" | "clock";
};

export type ColumnMapping = {
  sourceColumn: string;
  targetField: string | null;
};

export type PreviewRow = {
  "First Name": string;
  "Last Name": string;
  Email: string;
  Department: string;
  Title: string;
  Manager: string;
  Salary: string;
  "Start Date": string;
};

export const IMPORT_TYPES: ImportType[] = [
  {
    id: "employees",
    title: "Employees",
    description: "Bulk employee upload",
    fields: ["Name", "Email", "Department", "Position", "Salary", "Join Date"],
    emoji: "\u{1F465}",
    iconName: "users",
  },
  {
    id: "organization",
    title: "Organizational Structure",
    description: "Define your org hierarchy",
    fields: ["Department", "Head", "Parent Dept"],
    emoji: "\u{1F3E2}",
    iconName: "briefcase",
  },
  {
    id: "payroll",
    title: "Payroll History",
    description: "Import past payroll runs",
    fields: ["Employee ID", "Month", "Gross", "Deductions", "Net"],
    emoji: "\u{1F4B0}",
    iconName: "dollar-sign",
  },
  {
    id: "attendance",
    title: "Attendance Records",
    description: "Import attendance logs",
    fields: ["Employee ID", "Date", "In Time", "Out Time", "Status"],
    emoji: "\u23F0",
    iconName: "clock",
  },
];

export const TARGET_FIELDS = [
  { value: "firstName", label: "First Name" },
  { value: "lastName", label: "Last Name" },
  { value: "email", label: "Email" },
  { value: "department", label: "Department" },
  { value: "title", label: "Title / Position" },
  { value: "manager", label: "Manager" },
  { value: "salary", label: "Salary" },
  { value: "startDate", label: "Start Date" },
];

export const MOCK_PREVIEW_DATA: PreviewRow[] = [
  { "First Name": "Sarah", "Last Name": "Kim", Email: "sarah.kim@company.com", Department: "Engineering", Title: "Senior Engineer", Manager: "Emily Rodriguez", Salary: "95000", "Start Date": "2024-01-15" },
  { "First Name": "Marcus", "Last Name": "Chen", Email: "marcus@company.com", Department: "Design", Title: "Product Designer", Manager: "David Park", Salary: "85000", "Start Date": "2024-03-01" },
  { "First Name": "Emily", "Last Name": "Rodriguez", Email: "emily.r@company.com", Department: "Engineering", Title: "Tech Lead", Manager: "James Wilson", Salary: "120000", "Start Date": "2023-06-20" },
  { "First Name": "David", "Last Name": "Park", Email: "david.park@company.com", Department: "Design", Title: "Design Director", Manager: "", Salary: "140000", "Start Date": "2022-09-10" },
  { "First Name": "Jessica", "Last Name": "Taylor", Email: "", Department: "Marketing", Title: "Marketing Manager", Manager: "Lisa Chen", Salary: "92000", "Start Date": "2024-02-28" },
];

export const VALID_ROWS = 4;
export const WARNING_ROWS = 1;
export const ERROR_ROWS = 0;

export const STEPS: { key: Step; label: string }[] = [
  { key: "select", label: "Type" },
  { key: "upload", label: "Upload" },
  { key: "preview", label: "Preview" },
  { key: "summary", label: "Summary" },
];
