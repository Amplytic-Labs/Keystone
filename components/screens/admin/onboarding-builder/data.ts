export type ViewMode = "list" | "editor" | "preview";
export type EditorStep = "basic" | "tasks" | "documents" | "automation";
export type TaskType = "auto" | "manual" | "upload" | "meeting" | "form" | "training" | "equipment" | "account";
export type TaskPhase = "preboarding" | "day1" | "firstweek" | "thirtyday";
export type TemplateStatus = "active" | "draft" | "archived";

export interface Task {
  id: string;
  name: string;
  type: TaskType;
  phase: TaskPhase;
  timing: string;
  required: boolean;
  description?: string;
}

export interface DocumentRequirement {
  id: string;
  name: string;
  required: boolean;
  expiryTracking: boolean;
  conditional?: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  iconName: "user-plus" | "calendar" | "bell" | "tag" | "book-open" | "refresh-cw";
}

export interface Template {
  id: string;
  name: string;
  status: TemplateStatus;
  tasksCount: number;
  duration: number;
  departments: string[];
  usedCount: number;
  description?: string;
}

export const DEPARTMENTS = [
  "All Departments",
  "Engineering",
  "Design",
  "Marketing",
  "Sales",
  "HR",
  "Finance",
  "Operations",
  "Customer Support",
  "Legal",
  "Product",
];

export const INITIAL_TEMPLATES: Template[] = [
  {
    id: "1",
    name: "Default Employee Template",
    status: "active",
    tasksCount: 7,
    duration: 5,
    departments: ["All"],
    usedCount: 12,
    description: "Standard onboarding for all new employees",
  },
  {
    id: "2",
    name: "Engineering Role Template",
    status: "active",
    tasksCount: 10,
    duration: 7,
    departments: ["Engineering"],
    usedCount: 8,
    description: "Includes IT setup, code access, security training",
  },
  {
    id: "3",
    name: "Remote Worker Template",
    status: "draft",
    tasksCount: 8,
    duration: 5,
    departments: ["All"],
    usedCount: 0,
    description: "Includes laptop shipping, home office stipend",
  },
];

export const INITIAL_TASKS: Task[] = [
  { id: "1", name: "Welcome Email", type: "auto", phase: "preboarding", timing: "Day -3", required: true, description: "Auto-send welcome email" },
  { id: "2", name: "Send Offer Letter", type: "form", phase: "preboarding", timing: "Day -2", required: true, description: "Requires e-signature" },
  { id: "3", name: "Equipment Order", type: "equipment", phase: "preboarding", timing: "Day -2", required: true, description: "IT notification" },
  { id: "4", name: "Send Pre-boarding Survey", type: "form", phase: "preboarding", timing: "Day -1", required: false, description: "" },
  { id: "5", name: "Create Accounts (Email, Slack)", type: "account", phase: "preboarding", timing: "Day -1", required: true, description: "Auto-create accounts" },
  { id: "6", name: "HR Orientation Meeting", type: "meeting", phase: "day1", timing: "9:00 AM", required: true, description: "In-person orientation" },
  { id: "7", name: "Submit ID Documents", type: "upload", phase: "day1", timing: "Day 1", required: true, description: "Upload required documents" },
  { id: "8", name: "Review Company Handbook", type: "manual", phase: "day1", timing: "Day 1", required: true, description: "Acknowledge receipt" },
  { id: "9", name: "Benefits Enrollment", type: "form", phase: "day1", timing: "Day 1", required: true, description: "Complete enrollment forms" },
  { id: "10", name: "IT Security Training", type: "training", phase: "day1", timing: "Day 1", required: true, description: "Required security module" },
  { id: "11", name: "Team Introductions", type: "meeting", phase: "firstweek", timing: "Week 1", required: false, description: "Schedule meetings with team" },
  { id: "12", name: "Assign Buddy/Mentor", type: "auto", phase: "firstweek", timing: "Week 1", required: true, description: "Auto-assign buddy" },
  { id: "13", name: "Set Goals with Manager", type: "meeting", phase: "firstweek", timing: "Week 1", required: true, description: "1:1 goal setting meeting" },
  { id: "14", name: "Complete Compliance Training", type: "training", phase: "firstweek", timing: "Week 1", required: true, description: "3 compliance modules" },
  { id: "15", name: "30-Day Review Meeting", type: "meeting", phase: "thirtyday", timing: "Day 30", required: true, description: "Meeting with manager" },
  { id: "16", name: "Probation Confirmation", type: "form", phase: "thirtyday", timing: "Day 30", required: true, description: "Complete confirmation form" },
];

export const INITIAL_DOCUMENTS: DocumentRequirement[] = [
  { id: "1", name: "Government ID", required: true, expiryTracking: true },
  { id: "2", name: "Work Permit/Visa", required: false, expiryTracking: true, conditional: "For non-citizens" },
  { id: "3", name: "Bank Details", required: true, expiryTracking: false },
  { id: "4", name: "Emergency Contact Form", required: true, expiryTracking: false },
  { id: "5", name: "Tax Forms (W-9, etc.)", required: true, expiryTracking: false },
  { id: "6", name: "Education Certificates", required: false, expiryTracking: false },
  { id: "7", name: "Previous Employment Proof", required: false, expiryTracking: false },
  { id: "8", name: "NDA Signed", required: true, expiryTracking: false },
];

export const AUTOMATION_RULES: AutomationRule[] = [
  { id: "1", name: "Auto-assign Buddy", description: "Automatically assign buddy from same department", enabled: true, iconName: "user-plus" },
  { id: "2", name: "Calendar Invites", description: "Send calendar invites for all scheduled meetings", enabled: true, iconName: "calendar" },
  { id: "3", name: "IT Notification", description: "Notify IT department 3 days before start date", enabled: true, iconName: "bell" },
  { id: "4", name: "Equipment Ticket", description: "Create helpdesk ticket for equipment setup", enabled: true, iconName: "tag" },
  { id: "5", name: "Auto-Enroll Training", description: "Enroll new hire in training courses automatically", enabled: false, iconName: "book-open" },
  { id: "6", name: "Send Reminders", description: "Send automated reminders at configured intervals", enabled: true, iconName: "refresh-cw" },
];

export const TASK_TYPE_OPTIONS: {
  type: TaskType;
  label: string;
  iconName: "upload" | "file-text" | "book-open" | "video" | "monitor" | "key" | "settings";
  color: string;
}[] = [
  { type: "upload", label: "Document Submission", iconName: "upload", color: "#22C55E" },
  { type: "form", label: "Online Form", iconName: "file-text", color: "#3B82F6" },
  { type: "training", label: "Training Module", iconName: "book-open", color: "#8B5CF6" },
  { type: "meeting", label: "Meeting/Introduction", iconName: "video", color: "#EC4899" },
  { type: "equipment", label: "Equipment Setup", iconName: "monitor", color: "#F59E0B" },
  { type: "account", label: "Account Creation", iconName: "key", color: "#06B6D4" },
  { type: "auto", label: "Custom Task", iconName: "settings", color: "#6B7280" },
];

export const PHASES: TaskPhase[] = ["preboarding", "day1", "firstweek", "thirtyday"];

export const getPhaseLabel = (phase: TaskPhase): string => {
  switch (phase) {
    case "preboarding":
      return "Pre-Boarding (Before Day 1)";
    case "day1":
      return "Day 1 Tasks";
    case "firstweek":
      return "First Week";
    case "thirtyday":
      return "30-Day Checkpoint";
  }
};

export const getPhaseColor = (phase: TaskPhase): string => {
  switch (phase) {
    case "preboarding":
      return "#8B5CF6";
    case "day1":
      return "#FF5A1F";
    case "firstweek":
      return "#22C55E";
    case "thirtyday":
      return "#3B82F6";
  }
};

export const getTaskTypeIcon = (type: TaskType): "settings" | "clipboard" | "upload" | "video" | "file-text" | "book-open" | "monitor" | "key" => {
  switch (type) {
    case "auto":
      return "settings";
    case "manual":
      return "clipboard";
    case "upload":
      return "upload";
    case "meeting":
      return "video";
    case "form":
      return "file-text";
    case "training":
      return "book-open";
    case "equipment":
      return "monitor";
    case "account":
      return "key";
  }
};

export const getTaskTypeColor = (type: TaskType): string => {
  switch (type) {
    case "auto":
      return "#6B7280";
    case "manual":
      return "#8A8A82";
    case "upload":
      return "#22C55E";
    case "meeting":
      return "#EC4899";
    case "form":
      return "#3B82F6";
    case "training":
      return "#8B5CF6";
    case "equipment":
      return "#F59E0B";
    case "account":
      return "#06B6D4";
  }
};
