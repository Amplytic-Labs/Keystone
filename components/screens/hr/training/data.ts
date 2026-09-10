export type CourseRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  title: string;
  description: string | null;
  category: string;
  duration_hours: number;
  content_url: string | null;
  thumbnail_file_id: string | null;
  is_active: boolean;
  enrolled_count: number;
  created_at: string;
};

export type CourseAssignmentRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  course_id: string;
  user_id: string;
  assigned_by: string;
  status: string;
  progress: number;
  assigned_at: string;
  completed_at: string | null;
  created_at: string;
};

export type TrainingSessionRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  course_id: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  instructor_user_id: string | null;
  meeting_link: string | null;
  status: string;
  attendee_count: number;
  created_at: string;
};

export type UserProfileRow = {
  $id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  employment_status: string;
  company_id: string;
};

export const DEFAULT_CATEGORIES: string[] = [
  "All",
  "Management",
  "Technical",
  "Compliance",
  "Soft Skills",
  "Onboarding",
  "Safety",
];

export function initialsFromName(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatRelative(timestamp: string): string {
  if (!timestamp) return "";
  const now = Date.now();
  const t = new Date(timestamp).getTime();
  if (Number.isNaN(t)) return "";
  const diff = t - now;
  const absDiff = Math.abs(diff);
  const minutes = Math.floor(absDiff / 60000);
  if (minutes < 60) return diff > 0 ? `in ${minutes}m` : `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return diff > 0 ? `in ${hours}h` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return diff > 0 ? `in ${days}d` : `${days}d ago`;
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function sessionStatusLabel(status: string): string {
  switch (status) {
    case "scheduled":
      return "Scheduled";
    case "live":
      return "Live now";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return status || "Scheduled";
  }
}
