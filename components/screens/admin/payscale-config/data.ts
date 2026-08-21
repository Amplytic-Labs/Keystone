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
  baseRange: string;
  variableBonus: string;
  allowances: string;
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
    { role: "Software Engineer I", baseRange: "$55K - $75K", variableBonus: "10-15%", allowances: "$8,500" },
    { role: "Software Engineer II", baseRange: "$75K - $100K", variableBonus: "15-20%", allowances: "$12,000" },
    { role: "Senior Engineer", baseRange: "$95K - $125K", variableBonus: "20-25%", allowances: "$16,000" },
    { role: "Tech Lead", baseRange: "$120K - $150K", variableBonus: "25-30%", allowances: "$22,000" },
    { role: "Engineering Manager", baseRange: "$145K - $180K", variableBonus: "30-35%", allowances: "$28,000" },
  ],
  design: [
    { role: "UI Designer", baseRange: "$50K - $70K", variableBonus: "8-12%", allowances: "$6,000" },
    { role: "Senior Designer", baseRange: "$80K - $105K", variableBonus: "12-18%", allowances: "$11,000" },
    { role: "Design Lead", baseRange: "$110K - $140K", variableBonus: "18-24%", allowances: "$18,000" },
  ],
  marketing: [
    { role: "Marketing Specialist", baseRange: "$48K - $65K", variableBonus: "10-15%", allowances: "$5,500" },
    { role: "Marketing Manager", baseRange: "$85K - $115K", variableBonus: "20-28%", allowances: "$14,000" },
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
