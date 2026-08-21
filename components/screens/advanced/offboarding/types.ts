export type PipelineStatus = "completed" | "current" | "pending";

export type PipelineStep = {
  id: number;
  title: string;
  status: PipelineStatus;
};

export type OffboardingEmployee = {
  id: number;
  name: string;
  lastDay: string;
  initials: string;
};

export type AssetItem = {
  id: number;
  name: string;
  detail: string;
  returned: boolean;
  iconName: "monitor" | "key" | "file-text";
};

export type CurrentEmployee = {
  initials: string;
  name: string;
  title: string;
  lastDay: string;
  reason: string;
  daysLeft: number;
};
