export type EarningItem = {
  label: string;
  amount: string;
};

export type DeductionItem = {
  label: string;
  amount: string;
};

export type PayslipItem = {
  month: string;
  amount: string;
  status: string;
};

export const CURRENT_PAYROLL_MONTH = "March 2026";

export const SALARY_SUMMARY = {
  netPay: "$8,157.50",
  subtitle: "After taxes, deductions & LOP adjustments",
};

export const EARNINGS: EarningItem[] = [
  { label: "Basic Salary", amount: "$6,500.00" },
  { label: "HRA", amount: "$1,950.00" },
  { label: "Conveyance", amount: "$800.00" },
  { label: "Special Allowance", amount: "$500.00" },
];

export const TOTAL_EARNINGS = "$9,750.00";

export const DEDUCTIONS: DeductionItem[] = [
  { label: "Provident Fund", amount: "$780.00" },
  { label: "Tax (TDS)", amount: "$520.00" },
];

export const TOTAL_DEDUCTIONS = "$1,300.00";

export const LOP_DAYS = "1.5 days";
export const LOP_AMOUNT = "-$292.50";
export const TOTAL_LOP_ADJUSTMENT = "-$292.50";

export const GROSS_PAY_LABEL = "Gross Pay ($9,750.00)";
export const GROSS_PAY_VALUE = "$9,750.00";
export const LESS_DEDUCTIONS_LABEL = "Less: Deductions & LOP";
export const LESS_DEDUCTIONS_VALUE = "-$1,592.50";
export const NET_PAY_WITH_LOP = "$8,157.50";

export const QUICK_STATS = [
  { label: "Gross Pay", value: "$9,750", isAccent: false },
  { label: "Total Deductions", value: "$1,300", isAccent: false },
  { label: "Net Pay", value: "$8,157", isAccent: true },
] as const;

export const PAYROLL_RUN = {
  title: "Payroll Run Status",
  statusLabel: "Completed",
  branchLabel: "All Branches",
  buttonLabel: "RUN PAYROLL",
  lastRunInfo: "Last run: March 1, 2026 by Sarah Chen",
};

export const PREVIOUS_PAYSLIPS: PayslipItem[] = [
  { month: "February 2026", amount: "$8,320.00", status: "Paid" },
  { month: "January 2026", amount: "$8,450.00", status: "Paid" },
  { month: "December 2025", amount: "$8,200.00", status: "Paid" },
];
