export type Department = {
  id: string;
  name: string;
  head: string;
  employeeCount: number;
  color: string;
};

export type CompanyLocation = {
  id: string;
  name: string;
  address: string;
  isPrimary: boolean;
  employeeCount?: number;
  phone?: string;
};

export type Holiday = {
  id: string;
  name: string;
  date: string;
};

export type TimeOffPolicy = {
  id: string;
  name: string;
  days: number;
  period: string;
  details: string;
};

export type DocumentPolicy = {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
};

export type WeekDayKey =
  | "mon"
  | "tue"
  | "wed"
  | "thu"
  | "fri"
  | "sat"
  | "sun";

export type WeekDay = {
  key: WeekDayKey;
  label: string;
  defaultOn: boolean;
};

export type TabId = "general" | "departments" | "locations" | "policies";

export type WorkingDays = Record<WeekDayKey, boolean>;
