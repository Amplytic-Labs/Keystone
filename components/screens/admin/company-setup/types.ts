export type Department = {
  id: string;
  name: string;
  head: string;
};

export type ImportedEmployee = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  role: string;
};

export type ImportMethod = "csv" | "fresh" | null;

export type AdminRole = "owner" | "hr_manager";

export type FormData = {
  companyName: string;
  industry: string;
  companySize: string;
  country: string;
  logoUploaded: boolean;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  password: string;
  confirmPassword: string;
  role: AdminRole;
  departments: Department[];
  payFrequency: string;
  currency: string;
  firstPayDate: string;
  setupPayscaleLater: boolean;
  importMethod: ImportMethod;
  hasFile: boolean;
  importedData: ImportedEmployee[];
};

export type StepInfo = {
  title: string;
  subtitle: string;
};

export type Currency = {
  code: string;
  symbol: string;
  name: string;
};

export type PayFrequency = {
  value: string;
  label: string;
  description: string;
};

export type WelcomeChecklistItem = {
  label: string;
  done: boolean;
};
