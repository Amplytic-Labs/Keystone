export type ExpenseStatus = "pending" | "approved" | "rejected";

export type ExpenseCategory = "Travel" | "Meals" | "Office" | "Equipment";

export type ExpenseClaim = {
  id: number;
  category: ExpenseCategory;
  merchant: string;
  amount: string;
  date: string;
  status: ExpenseStatus;
  icon: string;
};

export const summaryData = {
  pending: { amount: "$2,450", count: 3 },
  approved: { amount: "$8,320", count: 12 },
  rejected: { amount: "$340", count: 1 },
  thisMonth: { spent: "$4,280" },
};

export const expenseClaims: ExpenseClaim[] = [
  {
    id: 1,
    category: "Travel",
    merchant: "United Airlines",
    amount: "$685.00",
    date: "Mar 15, 2025",
    status: "pending",
    icon: "send",
  },
  {
    id: 2,
    category: "Meals",
    merchant: "The Italian Place",
    amount: "$124.50",
    date: "Mar 14, 2025",
    status: "approved",
    icon: "coffee",
  },
  {
    id: 3,
    category: "Office",
    merchant: "Staples Business",
    amount: "$89.99",
    date: "Mar 13, 2025",
    status: "approved",
    icon: "monitor",
  },
  {
    id: 4,
    category: "Equipment",
    merchant: "Apple Store",
    amount: "$1,299.00",
    date: "Mar 12, 2025",
    status: "pending",
    icon: "package",
  },
  {
    id: 5,
    category: "Travel",
    merchant: "Hilton Hotels",
    amount: "$340.00",
    date: "Mar 10, 2025",
    status: "rejected",
    icon: "send",
  },
  {
    id: 6,
    category: "Meals",
    merchant: "Starbucks Corp",
    amount: "$47.25",
    date: "Mar 9, 2025",
    status: "approved",
    icon: "coffee",
  },
];

export const expenseTabs = [
  { id: "my-claims", label: "My Claims" },
  { id: "team-claims", label: "Team Claims" },
  { id: "all", label: "All" },
] as const;

export type ExpenseTabId = (typeof expenseTabs)[number]["id"];

export const getCategoryIconStyle = (category: ExpenseCategory): { bg: string; color: string } => {
  switch (category) {
    case "Travel":
      return { bg: "#EBE8E0", color: "#0E0F0C" };
    case "Meals":
      return { bg: "#FEF3C7", color: "#D97706" };
    case "Office":
      return { bg: "#DBEAFE", color: "#2563EB" };
    case "Equipment":
      return { bg: "#E0E7FF", color: "#4F46E5" };
    default:
      return { bg: "#EBE8E0", color: "#0E0F0C" };
  }
};

export const getStatusStyle = (status: ExpenseStatus): { bg: string; color: string; label: string } => {
  switch (status) {
    case "pending":
      return { bg: "#FFF4EC", color: "#FF5A1F", label: "Pending" };
    case "approved":
      return { bg: "#ECFFEB", color: "#22C55E", label: "Approved" };
    case "rejected":
      return { bg: "#FEECEC", color: "#EF4444", label: "Rejected" };
  }
};
