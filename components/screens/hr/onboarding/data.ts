export type TaskStatus = "completed" | "in-progress" | "pending" | "locked";

export type OnboardingTask = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  badgeText?: string;
  progressLabel?: string;
  actionLabel?: string;
  actionVariant?: "primary" | "secondary";
  iconName?: "play" | "target" | "calendar";
};

export const NEW_HIRE = {
  initials: "SK",
  name: "Sarah Kim",
  role: "Senior Engineer",
  startDate: "March 20, 2026",
  dayLabel: "Day 3 of 5",
  totalTasks: 7,
  completedTasks: 4,
};

export const ONBOARDING_TASKS: OnboardingTask[] = [
  {
    id: "personal-info",
    title: "Personal Information",
    description: "Fill in your details",
    status: "completed",
    badgeText: "Completed",
  },
  {
    id: "sign-documents",
    title: "Sign Documents",
    description: "NDA and employment contract",
    status: "completed",
    badgeText: "Signed",
  },
  {
    id: "it-equipment",
    title: "IT Equipment Setup",
    description: "Laptop and accessories",
    status: "completed",
    badgeText: "Ready for pickup",
  },
  {
    id: "team-intro",
    title: "Team Introduction",
    description: "Meet your team members",
    status: "in-progress",
    progressLabel: "2 of 5 met",
    actionLabel: "Schedule",
    actionVariant: "secondary",
    iconName: "play",
  },
  {
    id: "training-modules",
    title: "Training Modules",
    description: "Complete required training",
    status: "pending",
    progressLabel: "0 of 3 completed",
    actionLabel: "Start",
    actionVariant: "primary",
    iconName: "play",
  },
  {
    id: "okr-goals",
    title: "Set OKR Goals",
    description: "Define your first quarter goals",
    status: "pending",
    actionLabel: "Begin",
    actionVariant: "primary",
    iconName: "target",
  },
  {
    id: "thirty-day-checkin",
    title: "30-Day Check-in",
    description: "Meeting with your manager",
    status: "locked",
    iconName: "calendar",
  },
];
