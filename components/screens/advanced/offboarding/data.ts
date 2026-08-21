import type {
  PipelineStep,
  OffboardingEmployee,
  AssetItem,
  CurrentEmployee,
} from "./types";

export const PIPELINE_STEPS: PipelineStep[] = [
  { id: 1, title: "Resignation Received", status: "completed" },
  { id: 2, title: "Exit Interview Scheduled", status: "current" },
  { id: 3, title: "Knowledge Transfer", status: "pending" },
  { id: 4, title: "Asset Return", status: "pending" },
  { id: 5, title: "Access Revocation", status: "pending" },
  { id: 6, title: "Final Payroll", status: "pending" },
  { id: 7, title: "Offboarding Complete", status: "pending" },
];

export const ACTIVE_OFFBOARDINGS: OffboardingEmployee[] = [
  { id: 1, name: "James Wilson", lastDay: "12 days left", initials: "JW" },
  { id: 2, name: "Emily Chen", lastDay: "5 days left", initials: "EC" },
  { id: 3, name: "Michael Brown", lastDay: "18 days left", initials: "MB" },
];

export const ASSET_ITEMS: AssetItem[] = [
  { id: 1, name: "Laptop", detail: 'MacBook Pro 14"', returned: false, iconName: "monitor" },
  { id: 2, name: "Monitor", detail: '27" Dell', returned: false, iconName: "monitor" },
  { id: 3, name: "Security Badge", detail: "", returned: false, iconName: "key" },
  { id: 4, name: "Credit Card", detail: "Corporate", returned: false, iconName: "file-text" },
  { id: 5, name: "Documents", detail: "Confidential", returned: false, iconName: "file-text" },
];

export const CURRENT_EMPLOYEE: CurrentEmployee = {
  initials: "JW",
  name: "James Wilson",
  title: "Senior Developer \u00B7 Engineering",
  lastDay: "March 28, 2025",
  reason: "New opportunity",
  daysLeft: 12,
};
