export type PayGrade = {
  id: string;
  level: string;
  title: string;
  minSalary: number;
  maxSalary: number;
  employees: number;
};

export type SalaryStructure = {
  role: string;
  baseMin: number;
  baseMax: number;
  bonusMin: number;
  bonusMax: number;
  allowance: number;
};

export type DeductionBenefit = {
  id: number;
  name: string;
  type: string;
  value: string;
  mandatory: boolean;
  active: boolean;
  editable: boolean;
};

export const PAY_GRADES: PayGrade[] = [
  { id: "G1", level: "Grade 1", title: "Entry Level", minSalary: 40000, maxSalary: 55000, employees: 3 },
  { id: "G2", level: "Grade 2", title: "Junior", minSalary: 50000, maxSalary: 70000, employees: 5 },
  { id: "G3", level: "Grade 3", title: "Mid-Level", minSalary: 65000, maxSalary: 90000, employees: 8 },
  { id: "G4", level: "Grade 4", title: "Senior", minSalary: 85000, maxSalary: 115000, employees: 6 },
  { id: "G5", level: "Grade 5", title: "Lead", minSalary: 110000, maxSalary: 140000, employees: 3 },
  { id: "G6", level: "Grade 6", title: "Manager", minSalary: 130000, maxSalary: 170000, employees: 4 },
  { id: "G7", level: "Grade 7", title: "Director", minSalary: 160000, maxSalary: 200000, employees: 2 },
  { id: "G8", level: "Grade 8", title: "VP", minSalary: 190000, maxSalary: 250000, employees: 1 },
];

export const SALARY_STRUCTURES: Record<string, SalaryStructure[]> = {
  engineering: [
    { role: "Software Engineer I", baseMin: 55000, baseMax: 75000, bonusMin: 10, bonusMax: 15, allowance: 8500 },
    { role: "Software Engineer II", baseMin: 75000, baseMax: 100000, bonusMin: 15, bonusMax: 20, allowance: 12000 },
    { role: "Senior Engineer", baseMin: 95000, baseMax: 125000, bonusMin: 20, bonusMax: 25, allowance: 16000 },
    { role: "Tech Lead", baseMin: 120000, baseMax: 150000, bonusMin: 25, bonusMax: 30, allowance: 22000 },
    { role: "Engineering Manager", baseMin: 145000, baseMax: 180000, bonusMin: 30, bonusMax: 35, allowance: 28000 },
  ],
  design: [
    { role: "UI Designer", baseMin: 50000, baseMax: 70000, bonusMin: 8, bonusMax: 12, allowance: 6000 },
    { role: "Senior Designer", baseMin: 80000, baseMax: 105000, bonusMin: 12, bonusMax: 18, allowance: 11000 },
    { role: "Design Lead", baseMin: 110000, baseMax: 140000, bonusMin: 18, bonusMax: 24, allowance: 18000 },
  ],
  marketing: [
    { role: "Marketing Specialist", baseMin: 48000, baseMax: 65000, bonusMin: 10, bonusMax: 15, allowance: 5500 },
    { role: "Marketing Manager", baseMin: 85000, baseMax: 115000, bonusMin: 20, bonusMax: 28, allowance: 14000 },
  ],
};

export const DEPARTMENTS = [
  { id: "engineering", label: "Engineering" },
  { id: "design", label: "Design" },
  { id: "marketing", label: "Marketing" },
  { id: "sales", label: "Sales" },
  { id: "hr", label: "Human Resources" },
  { id: "finance", label: "Finance" },
];

export const DEDUCTIONS_BENEFITS: DeductionBenefit[] = [
  { id: 1, name: "Basic Salary", type: "Fixed", value: "40% of CTC", mandatory: true, active: true, editable: false },
  { id: 2, name: "HRA (House Rent)", type: "Percentage", value: "20%", mandatory: false, active: true, editable: true },
  { id: 3, name: "Transport Allowance", type: "Fixed Amount", value: "$1,600/month", mandatory: false, active: true, editable: true },
  { id: 4, name: "Medical Insurance", type: "Fixed Amount", value: "$500/month", mandatory: true, active: true, editable: false },
  { id: 5, name: "PF / 401(k)", type: "Percentage", value: "12%", mandatory: true, active: true, editable: true },
  { id: 6, name: "Income Tax (TDS)", type: "Calculated", value: "As per slab", mandatory: true, active: true, editable: false },
  { id: 7, name: "Performance Bonus", type: "Variable", value: "Up to 20%", mandatory: false, active: true, editable: true },
  { id: 8, name: "ESOP / Stock Options", type: "Variable", value: "Vesting schedule", mandatory: false, active: false, editable: true },
];

export const EARNINGS_NAMES = ["Basic Salary", "HRA (House Rent)", "Transport Allowance", "Performance Bonus"];
export const DEDUCTIONS_NAMES = ["PF / 401(k)", "Income Tax (TDS)"];
export const BENEFITS_NAMES = ["Medical Insurance", "ESOP / Stock Options"];

export const formatCurrency = (amount: number): string => {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`;
  }
  return `$${amount}`;
};

export const formatAllowance = (amount: number): string => `$${amount.toLocaleString("en-US")}`;

export const formatPercent = (value: number): string => `${value}%`;
