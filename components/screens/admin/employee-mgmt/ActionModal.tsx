import React, { useState } from "react";
import { View, Text, Modal, Pressable, ScrollView } from "react-native";
import { Switch, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  DEPARTMENTS,
  EMPLOYMENT_STATUSES,
  GRADES,
  MOCK_DOCUMENTS,
  POSITIONS,
  SALARY_REASONS,
  TERMINATION_REASONS,
} from "./data";
import type { Employee, ModalAction, TransferType } from "./types";
import {
  ModalButton,
  ModalCancelButton,
  ModalInput,
  ModalSelect,
} from "./ModalControls";
import StatusBadge from "./StatusBadge";

const StyledFeather = withUniwind(Feather);

type ActionModalProps = {
  visible: boolean;
  action: ModalAction | null;
  employee: Employee | null;
  onClose: () => void;
};

const MODAL_TITLES: Record<ModalAction, string> = {
  "edit-profile": "Edit Profile",
  "change-salary": "Change Salary/Pay",
  promote: "Promote Employee",
  "transfer-demote": "Transfer / Demote",
  "status-change": "Change Employment Status",
  documents: "Document Management",
};

const EmployeeHeader = ({ employee }: { employee: Employee }) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        backgroundColor: background,
        borderRadius: 16,
        padding: 14,
        marginBottom: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: employee.avatarColor,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          {employee.initials}
        </Text>
      </View>
      <View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 14,
            color: foreground,
            marginBottom: 2,
          }}
        >
          {employee.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          {employee.employeeId}
        </Text>
      </View>
    </View>
  );
};

const SectionLabel = ({ label }: { label: string }) => {
  const mutedForeground = useThemeColor("muted");
  return (
  <Text
    style={{
      fontFamily: "Inter-SemiBold",
      fontSize: 11,
      color: mutedForeground,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      marginBottom: 12,
      marginTop: 20,
    }}
  >
    {label}
  </Text>
  );
};

const ActionModal = ({
  visible,
  action,
  employee,
  onClose,
}: ActionModalProps) => {
  const [background, surfaceTertiary] = useThemeColor(["background", "surface-tertiary"]);

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const separator = useThemeColor("separator");
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    emergencyContact: "",
    emergencyPhone: "",
  });
  const [salaryForm, setSalaryForm] = useState({
    newSalary: "",
    effectiveDate: "",
    reason: "",
  });
  const [promotionForm, setPromotionForm] = useState({
    newPosition: "",
    newGrade: "",
    effectiveDate: "",
    notes: "",
  });
  const [transferForm, setTransferForm] = useState<{
    type: TransferType;
    newPosition: string;
    newDepartment: string;
    reason: string;
  }>({
    type: "transfer",
    newPosition: "",
    newDepartment: "",
    reason: "",
  });
  const [statusForm, setStatusForm] = useState({
    newStatus: "",
    lastWorkingDate: "",
    exitInterview: false,
    reason: "",
  });
  const [openSelect, setOpenSelect] = useState<string | null>(null);

  if (!employee || !action) return null;

  const toggleSelect = (key: string) => {
    setOpenSelect(openSelect === key ? null : key);
  };

  const resetOnClose = () => {
    setOpenSelect(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={resetOnClose}
    >
      <View style={{ flex: 1, backgroundColor: "rgba(14, 15, 12, 0.6)", justifyContent: "flex-end" }}>
        <View
          style={{
            backgroundColor: surface,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            maxHeight: "85%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 20,
              paddingHorizontal: 24,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: separator,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: foreground,
              }}
            >
              {MODAL_TITLES[action]}
            </Text>
            <Pressable
              onPress={resetOnClose}
              hitSlop={6}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: background,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name="x" size={18} color="#0E0F0C" />
              </View>
            </Pressable>
          </View>

          <ScrollView
            style={{ paddingHorizontal: 24, paddingVertical: 20 }}
            showsVerticalScrollIndicator={false}
          >
            {action === "edit-profile" && (
              <View>
                <EmployeeHeader employee={employee} />
                <SectionLabel label="Personal Information" />
                <View style={{ flexDirection: "row", gap: 12, marginBottom: 0 }}>
                  <View style={{ flex: 1 }}>
                    <ModalInput
                      label="First Name"
                      value={editForm.firstName || employee.name.split(" ")[0]}
                      onChangeText={(v) =>
                        setEditForm({ ...editForm, firstName: v })
                      }
                      iconName="user"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ModalInput
                      label="Last Name"
                      value={
                        editForm.lastName ||
                        employee.name.split(" ").slice(1).join(" ")
                      }
                      onChangeText={(v) =>
                        setEditForm({ ...editForm, lastName: v })
                      }
                    />
                  </View>
                </View>

                <SectionLabel label="Contact Information" />
                <ModalInput
                  label="Email"
                  value={editForm.email || employee.email}
                  onChangeText={(v) => setEditForm({ ...editForm, email: v })}
                  keyboardType="email-address"
                  iconName="mail"
                />
                <ModalInput
                  label="Phone"
                  value={editForm.phone || employee.phone}
                  onChangeText={(v) => setEditForm({ ...editForm, phone: v })}
                  keyboardType="phone-pad"
                  iconName="phone"
                />
                <ModalInput
                  label="Location"
                  value={editForm.location || employee.location}
                  onChangeText={(v) => setEditForm({ ...editForm, location: v })}
                  iconName="map-pin"
                />

                <SectionLabel label="Emergency Contact" />
                <ModalInput
                  label="Contact Name"
                  value={editForm.emergencyContact}
                  onChangeText={(v) =>
                    setEditForm({ ...editForm, emergencyContact: v })
                  }
                  iconName="users"
                />
                <ModalInput
                  label="Contact Phone"
                  value={editForm.emergencyPhone}
                  onChangeText={(v) =>
                    setEditForm({ ...editForm, emergencyPhone: v })
                  }
                  keyboardType="phone-pad"
                  iconName="phone"
                />

                <View style={{ flexDirection: "row", gap: 12, marginTop: 24 }}>
                  <View style={{ flex: 1 }}>
                    <ModalButton
                      label="Save Changes"
                      variant="secondary"
                      onPress={resetOnClose}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ModalCancelButton label="Cancel" onPress={resetOnClose} />
                  </View>
                </View>
              </View>
            )}

            {action === "change-salary" && (
              <View>
                <View
                  style={{
                    backgroundColor: background,
                    borderRadius: 16,
                    padding: 20,
                    marginBottom: 20,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 12,
                      color: mutedForeground,
                      marginBottom: 8,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                    }}
                  >
                    Current Annual Salary
                  </Text>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 28,
                      color: foreground,
                    }}
                  >
                    ${employee.salary.toLocaleString()}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: mutedForeground,
                      marginTop: 4,
                    }}
                  >
                    Grade {employee.grade} · {employee.role}
                  </Text>
                </View>

                <ModalInput
                  label="New Annual Salary ($)"
                  value={salaryForm.newSalary}
                  onChangeText={(v) =>
                    setSalaryForm({ ...salaryForm, newSalary: v })
                  }
                  placeholder="Enter new salary amount"
                  keyboardType="numeric"
                  iconName="dollar-sign"
                />
                <ModalInput
                  label="Effective Date"
                  value={salaryForm.effectiveDate}
                  onChangeText={(v) =>
                    setSalaryForm({ ...salaryForm, effectiveDate: v })
                  }
                  iconName="calendar"
                />
                <ModalSelect
                  label="Change Reason"
                  value={salaryForm.reason}
                  options={SALARY_REASONS}
                  open={openSelect === "salary-reason"}
                  onToggle={() => toggleSelect("salary-reason")}
                  onSelect={(v) => {
                    setSalaryForm({ ...salaryForm, reason: v });
                    setOpenSelect(null);
                  }}
                />

                <View
                  style={{
                    backgroundColor: "#FFF7ED",
                    borderWidth: 1,
                    borderColor: "#FED7AA",
                    borderRadius: 14,
                    padding: 16,
                    marginTop: 16,
                    marginBottom: 20,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 12,
                    }}
                  >
                    <StyledFeather name="alert-triangle" size={18} color="#EA580C" />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 13,
                        color: "#EA580C",
                      }}
                    >
                      Approval Workflow Required
                    </Text>
                  </View>
                  {[
                    { step: 1, label: "Manager Review" },
                    { step: 2, label: "HR Approval" },
                    { step: 3, label: "Finance Confirmation" },
                  ].map((item) => (
                    <View
                      key={item.step}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        marginTop: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          backgroundColor: surfaceTertiary,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <StyledFeather name="clock" size={12} color="#8A8A82" />
                      </View>
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 13,
                          color: mutedForeground,
                        }}
                      >
                        Step {item.step}: {item.label}
                      </Text>
                    </View>
                  ))}
                </View>

                <ModalButton label="Submit Change Request" variant="primary" onPress={resetOnClose} />
              </View>
            )}

            {action === "promote" && (
              <View>
                <View
                  style={{
                    backgroundColor: "#F0FDF4",
                    borderWidth: 1,
                    borderColor: "#BBF7D0",
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 20,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 11,
                      color: "#16A34A",
                      marginBottom: 8,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                    }}
                  >
                    Current Position
                  </Text>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 18,
                      color: foreground,
                      marginBottom: 4,
                    }}
                  >
                    {employee.role}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: mutedForeground,
                    }}
                  >
                    Grade {employee.grade} · ${employee.salary.toLocaleString()}/year
                  </Text>
                </View>

                <ModalSelect
                  label="New Position"
                  value={promotionForm.newPosition || employee.role}
                  options={POSITIONS}
                  open={openSelect === "promote-position"}
                  onToggle={() => toggleSelect("promote-position")}
                  onSelect={(v) => {
                    setPromotionForm({ ...promotionForm, newPosition: v });
                    setOpenSelect(null);
                  }}
                />
                <ModalSelect
                  label="New Grade/Level"
                  value={promotionForm.newGrade || employee.grade}
                  options={GRADES}
                  open={openSelect === "promote-grade"}
                  onToggle={() => toggleSelect("promote-grade")}
                  onSelect={(v) => {
                    setPromotionForm({ ...promotionForm, newGrade: v });
                    setOpenSelect(null);
                  }}
                />
                <ModalInput
                  label="Effective Date"
                  value={promotionForm.effectiveDate}
                  onChangeText={(v) =>
                    setPromotionForm({ ...promotionForm, effectiveDate: v })
                  }
                  iconName="calendar"
                />
                <ModalInput
                  label="Notes / Justification"
                  value={promotionForm.notes}
                  onChangeText={(v) =>
                    setPromotionForm({ ...promotionForm, notes: v })
                  }
                  placeholder="Add promotion justification..."
                  multiline
                />

                <View style={{ marginTop: 8 }}>
                  <ModalButton
                    label="Submit Promotion"
                    variant="success"
                    iconName="award"
                    onPress={resetOnClose}
                  />
                </View>
              </View>
            )}

            {action === "transfer-demote" && (
              <View>
                <View
                  style={{
                    flexDirection: "row",
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 4,
                    marginBottom: 20,
                  }}
                >
                  {(["transfer", "demote"] as TransferType[]).map((type) => {
                    const isSelected = transferForm.type === type;
                    return (
                      <Pressable
                        key={type}
                        onPress={() =>
                          setTransferForm({ ...transferForm, type })
                        }
                        hitSlop={4}
                        style={{ flex: 1 }}
                      >
                        <View
                          style={{
                            height: 36,
                            borderRadius: 8,
                            backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 13,
                              color: isSelected
                                ? type === "demote"
                                  ? "#DC2626"
                                  : "#0E0F0C"
                                : "#8A8A82",
                            }}
                          >
                            {type === "transfer"
                              ? "Lateral Transfer"
                              : "Demotion"}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                {transferForm.type === "demote" && (
                  <View
                    style={{
                      backgroundColor: "#FEF2F2",
                      borderWidth: 1,
                      borderColor: "#FECACA",
                      borderRadius: 14,
                      padding: 14,
                      marginBottom: 20,
                      flexDirection: "row",
                      gap: 12,
                      alignItems: "flex-start",
                    }}
                  >
                    <StyledFeather name="alert-triangle" size={20} color="#DC2626" />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 13,
                          color: "#DC2626",
                          marginBottom: 4,
                        }}
                      >
                        Demotion Requires Documentation
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 12,
                          color: mutedForeground,
                        }}
                      >
                        This action requires documented performance issues and HR approval.
                      </Text>
                    </View>
                  </View>
                )}

                {transferForm.type === "transfer" && (
                  <ModalSelect
                    label="New Department"
                    value={transferForm.newDepartment || employee.department}
                    options={DEPARTMENTS}
                    open={openSelect === "transfer-dept"}
                    onToggle={() => toggleSelect("transfer-dept")}
                    onSelect={(v) => {
                      setTransferForm({ ...transferForm, newDepartment: v });
                      setOpenSelect(null);
                    }}
                  />
                )}

                <ModalSelect
                  label={`New Position (${transferForm.type === "demote" ? "Lower Level" : "Same Level"})`}
                  value={transferForm.newPosition || employee.role}
                  options={POSITIONS}
                  open={openSelect === "transfer-position"}
                  onToggle={() => toggleSelect("transfer-position")}
                  onSelect={(v) => {
                    setTransferForm({ ...transferForm, newPosition: v });
                    setOpenSelect(null);
                  }}
                />

                <ModalInput
                  label={`Reason ${transferForm.type === "demote" ? "*" : ""}`}
                  value={transferForm.reason}
                  onChangeText={(v) =>
                    setTransferForm({ ...transferForm, reason: v })
                  }
                  placeholder={
                    transferForm.type === "demote"
                      ? "Document the reason for demotion..."
                      : "Explain the reason for transfer..."
                  }
                  multiline
                />

                <View
                  style={{
                    backgroundColor: "#FFFBEB",
                    borderWidth: 1,
                    borderColor: "#FDE68A",
                    borderRadius: 14,
                    padding: 14,
                    marginBottom: 20,
                    flexDirection: "row",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <StyledFeather name="alert-triangle" size={18} color="#D97706" />
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: "#92400E",
                      flex: 1,
                      lineHeight: 16,
                    }}
                  >
                    This action will be logged and requires confirmation from all parties involved.
                  </Text>
                </View>

                <ModalButton
                  label={`Confirm ${transferForm.type === "transfer" ? "Transfer" : "Demotion"}`}
                  variant={transferForm.type === "demote" ? "danger" : "secondary"}
                  iconName="shuffle"
                  onPress={resetOnClose}
                />
              </View>
            )}

            {action === "status-change" && (
              <View>
                <View
                  style={{
                    backgroundColor: background,
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 20,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: mutedForeground,
                    }}
                  >
                    Current Status
                  </Text>
                  <StatusBadge status={employee.status} />
                </View>

                <ModalSelect
                  label="New Employment Status"
                  value={statusForm.newStatus}
                  options={EMPLOYMENT_STATUSES}
                  open={openSelect === "status"}
                  onToggle={() => toggleSelect("status")}
                  onSelect={(v) => {
                    setStatusForm({ ...statusForm, newStatus: v });
                    setOpenSelect(null);
                  }}
                />

                {(statusForm.newStatus === "Terminated" ||
                  statusForm.newStatus === "Inactive") && (
                  <>
                    <ModalInput
                      label="Last Working Date *"
                      value={statusForm.lastWorkingDate}
                      onChangeText={(v) =>
                        setStatusForm({ ...statusForm, lastWorkingDate: v })
                      }
                      iconName="calendar"
                    />
                    <ModalSelect
                      label="Termination Reason *"
                      value={statusForm.reason}
                      options={TERMINATION_REASONS}
                      open={openSelect === "termination-reason"}
                      onToggle={() => toggleSelect("termination-reason")}
                      onSelect={(v) => {
                        setStatusForm({ ...statusForm, reason: v });
                        setOpenSelect(null);
                      }}
                    />

                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        padding: 14,
                        backgroundColor: background,
                        borderRadius: 12,
                        marginBottom: 16,
                      }}
                    >
                      <Switch
                        isSelected={statusForm.exitInterview}
                        onSelectedChange={(value: boolean) =>
                          setStatusForm({
                            ...statusForm,
                            exitInterview: value,
                          })
                        }
                        className="w-[44px] h-[26px]"
                      >
                        <Switch.Thumb className="w-[20px] h-[20px]" />
                      </Switch>
                      <Text
                        style={{
                          fontFamily: "Inter-Medium",
                          fontSize: 14,
                          color: foreground,
                          flex: 1,
                        }}
                      >
                        Schedule Exit Interview
                      </Text>
                    </View>

                    <View
                      style={{
                        backgroundColor: "#FEF2F2",
                        borderWidth: 1,
                        borderColor: "#FECACA",
                        borderRadius: 14,
                        padding: 14,
                        marginBottom: 20,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          gap: 10,
                          alignItems: "flex-start",
                        }}
                      >
                        <StyledFeather name="alert-triangle" size={18} color="#DC2626" />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontFamily: "Inter-SemiBold",
                              fontSize: 13,
                              color: "#DC2626",
                              marginBottom: 4,
                            }}
                          >
                            Irreversible Action
                          </Text>
                          <Text
                            style={{
                              fontFamily: "Inter-Regular",
                              fontSize: 12,
                              color: mutedForeground,
                              lineHeight: 16,
                            }}
                          >
                            This action cannot be undone. All system access will be revoked on the specified date.
                          </Text>
                        </View>
                      </View>
                    </View>
                  </>
                )}

                {statusForm.newStatus === "Notice Period" && (
                  <View
                    style={{
                      backgroundColor: "#FFFBEB",
                      borderWidth: 1,
                      borderColor: "#FDE68A",
                      borderRadius: 14,
                      padding: 14,
                      marginBottom: 20,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 13,
                        color: "#92400E",
                        lineHeight: 18,
                      }}
                    >
                      Employee will enter notice period. Standard notice period is 2 weeks to 30 days depending on employment contract.
                    </Text>
                  </View>
                )}

                <ModalButton
                  label={
                    statusForm.newStatus === "Terminated" ||
                    statusForm.newStatus === "Inactive"
                      ? "Confirm Status Change"
                      : "Update Status"
                  }
                  variant={
                    statusForm.newStatus === "Terminated" ||
                    statusForm.newStatus === "Inactive"
                      ? "danger"
                      : "primary"
                  }
                  iconName={
                    statusForm.newStatus === "Terminated" ||
                    statusForm.newStatus === "Inactive"
                      ? "alert-triangle"
                      : "check-circle"
                  }
                  onPress={resetOnClose}
                />
              </View>
            )}

            {action === "documents" && (
              <View>
                <View
                  style={{
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: border,
                    borderRadius: 16,
                    padding: 24,
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 16,
                      backgroundColor: background,
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 12,
                    }}
                  >
                    <StyledFeather name="upload" size={24} color="#8A8A82" />
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 14,
                      color: foreground,
                      marginBottom: 4,
                    }}
                  >
                    Upload Documents
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    PDF, DOC, JPG up to 10MB
                  </Text>
                </View>

                <SectionLabel label="Employee Documents" />

                <View style={{ gap: 10 }}>
                  {MOCK_DOCUMENTS.map((doc, idx) => (
                    <View
                      key={idx}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        padding: 14,
                        backgroundColor: background,
                        borderRadius: 12,
                        gap: 12,
                      }}
                    >
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          backgroundColor:
                            doc.status === "expiring" ? "#FEF3C7" : "#EBE8E0",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <StyledFeather
                          name="file-text"
                          size={18}
                          color={doc.status === "expiring" ? "#D97706" : "#8A8A82"}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontFamily: "Inter-Medium",
                            fontSize: 13,
                            color: foreground,
                            marginBottom: 2,
                          }}
                        >
                          {doc.name}
                        </Text>
                        <Text
                          style={{
                            fontFamily: "Inter-Regular",
                            fontSize: 11,
                            color: mutedForeground,
                          }}
                        >
                          Uploaded {doc.date}
                        </Text>
                      </View>
                      <View
                        style={{
                          paddingVertical: 4,
                          paddingHorizontal: 8,
                          borderRadius: 6,
                          backgroundColor:
                            doc.status === "expiring" ? "#FEF3C7" : "#DCFCE7",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontSize: 10,
                            color: doc.status === "expiring" ? "#D97706" : "#16A34A",
                          }}
                        >
                          {doc.status === "expiring" ? "Expiring Soon" : "Valid"}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View
                  style={{
                    backgroundColor: "#FEF3C7",
                    borderWidth: 1,
                    borderColor: "#FDE68A",
                    borderRadius: 12,
                    padding: 14,
                    marginTop: 16,
                    flexDirection: "row",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <StyledFeather name="alert-triangle" size={16} color="#D97706" />
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: "#92400E",
                      flex: 1,
                    }}
                  >
                    1 document expiring within 90 days
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default ActionModal;
