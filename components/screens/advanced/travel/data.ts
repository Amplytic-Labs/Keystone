export type TripStatus = "pending" | "approved" | "rejected" | "completed" | "cancelled";

export type TravelTripRow = {
  $id: string;
  company_id: string;
  user_id: string;
  title: string;
  destination: string;
  purpose: string;
  start_date: string;
  end_date: string;
  estimated_cost: number;
  actual_cost?: number | null;
  currency: string;
  status: string;
  approved_at?: string | null;
  approved_by?: string | null;
  bookings?: string | null;
  created_at: string;
};

export type UserRow = {
  $id: string;
  full_name: string;
  job_title?: string | null;
};

export const TRAVEL_TABS = [
  { id: "my-trips", label: "My Trips" },
  { id: "pending", label: "Pending" },
  { id: "all", label: "All" },
] as const;

export type TravelTabId = (typeof TRAVEL_TABS)[number]["id"];

export const CURRENCIES = ["USD", "EUR", "GBP", "BDT", "INR", "AED", "SGD"];

export function normalizeStatus(value: string): TripStatus {
  const v = (value || "").toLowerCase();
  if (v === "approved" || v === "rejected" || v === "completed" || v === "cancelled") return v;
  return "pending";
}

export function statusConfig(value: string): { bg: string; color: string; label: string } {
  const s = normalizeStatus(value);
  if (s === "approved") return { bg: "rgba(34,197,94,0.1)", color: "#22C55E", label: "Approved" };
  if (s === "rejected") return { bg: "rgba(239,68,68,0.1)", color: "#EF4444", label: "Rejected" };
  if (s === "completed") return { bg: "rgba(138,138,130,0.12)", color: "#8A8A82", label: "Completed" };
  if (s === "cancelled") return { bg: "rgba(220,38,38,0.1)", color: "#DC2626", label: "Cancelled" };
  return { bg: "rgba(255,90,31,0.1)", color: "#FF5A1F", label: "Pending" };
}

export function currencySymbol(currency: string): string {
  switch ((currency || "").toUpperCase()) {
    case "USD": return "$";
    case "EUR": return "€";
    case "GBP": return "£";
    case "BDT": return "৳";
    case "INR": return "₹";
    case "AED": return "AED ";
    case "SGD": return "S$";
    default: return "$";
  }
}

export function formatAmount(cents: number, currency: string): string {
  const sym = currencySymbol(currency);
  return `${sym}${(cents / 100).toFixed(2)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export type Booking = { type: string; reference?: string; cost?: number };

export function parseBookings(json: string | null | undefined): Booking[] {
  if (!json) return [];
  try { return JSON.parse(json) as Booking[]; } catch { return []; }
}
