export type ExpenseStatus = "pending" | "approved" | "rejected";

// Import the canonical formatAmount (re-exported below) so computeSummary
// can use it without circular reference. The re-export at the bottom of
// this file is for backwards-compat with existing importers.
import { formatCurrencyPrecise as formatAmount } from "@/lib/currency";

export type ExpenseClaimRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  amount: number;
  currency: string;
  category: string;
  merchant: string;
  date: string;
  description: string | null;
  receipt_file_id: string | null;
  status: string;
  approved_at: string | null;
  approved_by: string | null;
  rejection_reason: string | null;
  created_at: string;
};

export type OrgUserRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
  department_id: string | null;
  employment_status: string | null;
  reports_to: string | null;
};

export type CompanyPreferencesRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  auto_approve_expense_threshold: number | null;
};

export type ExpenseTabId = "my-claims" | "pending" | "all";

export const EXPENSE_TABS: { id: ExpenseTabId; label: string }[] = [
  { id: "my-claims", label: "My Claims" },
  { id: "pending", label: "Pending Approval" },
  { id: "all", label: "All" },
];

export const CATEGORY_OPTIONS: { value: string; label: string; icon: string; bg: string; color: string }[] = [
  { value: "travel", label: "Travel", icon: "send", bg: "#EBE8E0", color: "#0E0F0C" },
  { value: "meals", label: "Meals", icon: "coffee", bg: "#FEF3C7", color: "#D97706" },
  { value: "office", label: "Office", icon: "monitor", bg: "#DBEAFE", color: "#2563EB" },
  { value: "equipment", label: "Equipment", icon: "package", bg: "#E0E7FF", color: "#4F46E5" },
  { value: "software", label: "Software", icon: "code", bg: "#FCE7F3", color: "#DB2777" },
  { value: "training", label: "Training", icon: "book-open", bg: "#D1FAE5", color: "#059669" },
  { value: "other", label: "Other", icon: "more-horizontal", bg: "#EBE8E0", color: "#0E0F0C" },
];

export const CURRENCY_OPTIONS: { value: string; label: string; symbol: string }[] = [
  { value: "USD", label: "USD", symbol: "$" },
  { value: "EUR", label: "EUR", symbol: "€" },
  { value: "GBP", label: "GBP", symbol: "£" },
  { value: "INR", label: "INR", symbol: "₹" },
];

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pending: { bg: "#FFF4EC", color: "#FF5A1F" },
  approved: { bg: "#ECFFEB", color: "#22C55E" },
  rejected: { bg: "#FEECEC", color: "#EF4444" },
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status?.toLowerCase()] || status || "Pending";
}

export function statusStyle(status: string): { bg: string; color: string } {
  return STATUS_COLORS[status?.toLowerCase()] || STATUS_COLORS.pending;
}

export function getCategoryStyle(category: string): { bg: string; color: string; icon: string; label: string } {
  const found = CATEGORY_OPTIONS.find((c) => c.value === category?.toLowerCase());
  if (found) return found;
  return { bg: "#EBE8E0", color: "#0E0F0C", icon: "more-horizontal", label: category || "Other" };
}

// formatAmount was previously reimplemented here as a near-duplicate of
// lib/currency.ts's formatCurrencyPrecise. To avoid drift between the two
// implementations, we re-export from the canonical source. Existing
// importers (ExpenseClaimCard, RejectSheet, index.ts) that import
// `formatAmount` from this module will continue to work.
export { formatCurrencyPrecise as formatAmount } from "@/lib/currency";

export function formatDate(date: string): string {
  if (!date) return "—";
  try {
    const d = new Date(date);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  } catch {
    return date;
  }
}

export function initialsFromName(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function isPending(claim: ExpenseClaimRow): boolean {
  return claim.status?.toLowerCase() === "pending";
}

export type SummaryData = {
  pending: { amount: string; count: number };
  approved: { amount: string; count: number };
  rejected: { amount: string; count: number };
  thisMonth: { spent: string };
};

export function computeSummary(
  claims: ExpenseClaimRow[],
  currency: string
): SummaryData {
  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let thisMonth = 0;
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  let pendingCount = 0;
  let approvedCount = 0;
  let rejectedCount = 0;
  for (const c of claims) {
    const amt = Number(c.amount || 0);
    if (c.status?.toLowerCase() === "approved") {
      approved += amt;
      approvedCount += 1;
    } else if (c.status?.toLowerCase() === "rejected") {
      rejected += amt;
      rejectedCount += 1;
    } else {
      pending += amt;
      pendingCount += 1;
    }
    try {
      const d = new Date(c.date || c.created_at);
      if (d.getMonth() === month && d.getFullYear() === year) {
        thisMonth += amt;
      }
    } catch {}
  }
  return {
    pending: { amount: formatAmount(pending, currency), count: pendingCount },
    approved: { amount: formatAmount(approved, currency), count: approvedCount },
    rejected: { amount: formatAmount(rejected, currency), count: rejectedCount },
    thisMonth: { spent: formatAmount(thisMonth, currency) },
  };
}
