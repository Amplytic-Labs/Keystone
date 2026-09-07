export type BenefitEnrollmentRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  benefit_name: string;
  plan_name: string;
  plan_year: string;
  monthly_cost: number;
  auto_renew: boolean;
  status: string;
  enrolled_at: string;
  created_at: string;
};

export type BeneficiaryRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  name: string;
  relationship: string;
  date_of_birth: string | null;
  is_primary: boolean;
  created_at: string;
};

export type BenefitTab = "my" | "dependents";

export const BENEFIT_TABS: { key: BenefitTab; label: string }[] = [
  { key: "my", label: "My Benefits" },
  { key: "dependents", label: "Dependents" },
];

export const RELATIONSHIP_OPTIONS: { value: string; label: string }[] = [
  { value: "spouse", label: "Spouse" },
  { value: "domestic_partner", label: "Domestic Partner" },
  { value: "child", label: "Child" },
  { value: "parent", label: "Parent" },
  { value: "sibling", label: "Sibling" },
  { value: "other", label: "Other" },
];

export const BENEFIT_NAME_OPTIONS: { value: string; label: string; icon: string }[] = [
  { value: "Health Insurance", label: "Health Insurance", icon: "activity" },
  { value: "Dental Coverage", label: "Dental Coverage", icon: "heart" },
  { value: "Vision Plan", label: "Vision Plan", icon: "shield" },
  { value: "401(k) Retirement", label: "401(k) Retirement", icon: "briefcase" },
  { value: "Life Insurance", label: "Life Insurance", icon: "umbrella" },
  { value: "PTO/Leave", label: "PTO/Leave", icon: "map" },
  { value: "Wellness Stipend", label: "Wellness Stipend", icon: "zap" },
  { value: "Other", label: "Other", icon: "plus-circle" },
];

export const STATUS_LABELS: Record<string, string> = {
  active: "Enrolled",
  cancelled: "Cancelled",
  pending: "Pending",
};

export const STATUS_COLORS: Record<string, string> = {
  active: "#22C55E",
  cancelled: "#EF4444",
  pending: "#F59E0B",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] || status || "Enrolled";
}

export function statusColor(status: string): string {
  return STATUS_COLORS[status] || "#22C55E";
}

export function initialsFromName(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatMonthlyCost(cost: number): string {
  if (!cost || cost === 0) return "$0";
  return `$${Number(cost).toLocaleString()}/mo`;
}

export function planYearOptions(): { value: string; label: string }[] {
  const currentYear = new Date().getFullYear();
  const years: { value: string; label: string }[] = [];
  for (let i = -2; i <= 2; i++) {
    const y = currentYear + i;
    years.push({ value: String(y), label: String(y) });
  }
  return years;
}

export function iconForBenefit(benefitName: string): string {
  const found = BENEFIT_NAME_OPTIONS.find((b) => b.value === benefitName);
  if (found) return found.icon;
  return "plus-circle";
}
