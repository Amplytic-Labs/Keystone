export type AssetStatus = "available" | "assigned" | "damaged" | "retired" | "returned";

export type AssetRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  category: string;
  serial_number: string | null;
  purchase_date: string | null;
  purchase_value: number | null;
  status: string;
  assignee_user_id: string | null;
  assigned_at: string | null;
  notes: string | null;
  created_at: string;
};

export type UserProfileRow = {
  $id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  department_id: string | null;
  employment_status: string;
  company_id: string;
};

export const CATEGORIES: { label: string; value: string; emoji: string }[] = [
  { label: "All", value: "all", emoji: "" },
  { label: "Laptops", value: "laptop", emoji: "\u{1F4BB}" },
  { label: "Monitors", value: "monitor", emoji: "\u{1F5A5}\uFE0F" },
  { label: "Phones", value: "phone", emoji: "\u{1F4F1}" },
  { label: "Tablets", value: "tablet", emoji: "\u{1F4F1}" },
  { label: "Furniture", value: "furniture", emoji: "\u{1F6CB}\uFE0F" },
  { label: "Software", value: "software", emoji: "\u{1F4BE}" },
  { label: "Other", value: "other", emoji: "\u{1F4E6}" },
];

export const STATUS_LABELS: Record<string, string> = {
  available: "Available",
  assigned: "Assigned",
  damaged: "Damaged",
  retired: "Retired",
  returned: "Returned",
};

export const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  available: { bg: "rgba(245, 158, 11, 0.12)", color: "#F59E0B" },
  assigned: { bg: "rgba(255, 90, 31, 0.12)", color: "#FF5A1F" },
  damaged: { bg: "rgba(239, 68, 68, 0.12)", color: "#EF4444" },
  retired: { bg: "rgba(107, 114, 128, 0.12)", color: "#6B7280" },
  returned: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E" },
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] || status || "Unknown";
}

export function categoryEmoji(category: string): string {
  const cat = CATEGORIES.find((c) => c.value === category);
  return cat?.emoji || "\u{1F4E6}";
}

export function categoryLabel(category: string): string {
  const cat = CATEGORIES.find((c) => c.value === category);
  return cat?.label || category || "Other";
}

export function initialsFromName(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function formatCurrency(value: number | null): string {
  if (value === null || value === undefined) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}
