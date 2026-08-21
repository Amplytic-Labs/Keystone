import React, { createContext, useContext, useState, type ReactNode } from "react";

export type UserRole = "admin" | "hr" | "employee";

interface RoleContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  isAdmin: () => boolean;
  isHR: () => boolean;
  isEmployee: () => boolean;
  canAccessHRFeatures: () => boolean;
  canAccessAdminFeatures: () => boolean;
}

const RoleContext = createContext<RoleContextType>({
  userRole: "employee",
  setUserRole: () => {},
  isAdmin: () => false,
  isHR: () => false,
  isEmployee: () => true,
  canAccessHRFeatures: () => false,
  canAccessAdminFeatures: () => false,
});

type RoleProviderProps = {
  children: ReactNode;
  initialRole?: UserRole;
  onRoleChange?: (role: UserRole) => void;
};

export function RoleProvider({
  children,
  initialRole = "employee",
  onRoleChange,
}: RoleProviderProps) {
  const [userRole, setUserRoleState] = useState<UserRole>(initialRole);

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role);
    onRoleChange?.(role);
  };

  const value: RoleContextType = {
    userRole,
    setUserRole,
    isAdmin: () => userRole === "admin",
    isHR: () => userRole === "hr",
    isEmployee: () => userRole === "employee",
    canAccessHRFeatures: () => userRole === "admin" || userRole === "hr",
    canAccessAdminFeatures: () => userRole === "admin",
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}

export default RoleContext;
