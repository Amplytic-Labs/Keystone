import type { ComponentProps } from "react";
import type Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type EmployeeStatus = "active" | "on-leave" | "probation";

export type Employee = {
  id: number;
  employeeId: string;
  name: string;
  role: string;
  department: string;
  status: EmployeeStatus;
  initials: string;
  avatarColor: string;
  salary: number;
  salaryDisplay: string;
  grade: string;
  joinDate: string;
  email: string;
  phone: string;
  location: string;
};

export type FilterType = "all" | "active" | "on-leave" | "probation";

export type ModalAction =
  | "edit-profile"
  | "change-salary"
  | "promote"
  | "transfer-demote"
  | "status-change"
  | "documents";

export type ActionVariant = "default" | "danger" | "success";

export type ActionItem = {
  iconName: IconName;
  label: string;
  action: ModalAction;
  variant: ActionVariant;
};

export type MockDocument = {
  name: string;
  date: string;
  status: "valid" | "expiring";
  expiry: string;
};

export type TransferType = "transfer" | "demote";
