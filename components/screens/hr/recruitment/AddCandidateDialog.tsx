import React from "react";
import { View, Text, Pressable, TextInput, ScrollView } from "react-native";
import { Dialog, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { SOURCE_OPTIONS } from "./data";

const StyledFeather = withUniwind(Feather);

type AddCandidateDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => {
  const foreground = useThemeColor("foreground");
  return (
  <Text
    style={{
      fontFamily: "Inter-Medium",
      fontSize: 13,
      color: foreground,
      marginBottom: 6,
    }}
  >
    {children}
  </Text>
  );
};

const AddCandidateDialog = ({
  isOpen,
  onOpenChange,
}: AddCandidateDialogProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const inputStyle = {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: surfaceSecondary,
    borderRadius: 12,
    fontFamily: "Inter-Regular" as const,
    fontSize: 14,
    color: foreground,
    backgroundColor: surface,
  };
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [position, setPosition] = React.useState("");
  const [source, setSource] = React.useState(SOURCE_OPTIONS[0]);
  const [notes, setNotes] = React.useState("");

  const existingEmails = [
    "jessica.lee@email.com",
    "ryan.t@company.com",
    "aisha.patel@mail.com",
    "tom.wilson@corp.com",
    "maria.g@design.co",
    "james.chen@data.io",
  ];
  const isDuplicateEmail =
    email.length > 0 && existingEmails.includes(email.toLowerCase());

  const resetForm = () => {
    setName("");
    setEmail("");
    setPosition("");
    setSource(SOURCE_OPTIONS[0]);
    setNotes("");
  };

  const handleClose = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={handleClose} animation="disable-all">
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content
          style={{
            backgroundColor: surface,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 24,
            maxHeight: "90%",
          }}
        >
          <Dialog.Close variant="ghost" />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
              }}
            >
              Add New Candidate
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
            <View style={{ gap: 16 }}>
              <View>
                <FieldLabel>Full Name *</FieldLabel>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter candidate's full name"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>

              <View>
                <FieldLabel>Email Address *</FieldLabel>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email address"
                  placeholderTextColor="#8A8A82"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{
                    ...inputStyle,
                    borderColor: isDuplicateEmail ? "#DC2626" : "#EBE8E0",
                  }}
                />

                {isDuplicateEmail && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 8,
                      padding: 10,
                      backgroundColor: "rgba(239, 68, 68, 0.08)",
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: "rgba(239, 68, 68, 0.2)",
                    }}
                  >
                    <StyledFeather name="alert-triangle" size={16} color="#DC2626" />
                    <Text
                      style={{
                        fontFamily: "Inter-Medium",
                        fontSize: 12,
                        color: "#DC2626",
                      }}
                    >
                      ⚠️ A candidate with this email already exists
                    </Text>
                  </View>
                )}
              </View>

              <View>
                <FieldLabel>Applied Position *</FieldLabel>
                <TextInput
                  value={position}
                  onChangeText={setPosition}
                  placeholder="e.g., UX Designer, Backend Developer"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>

              <View>
                <FieldLabel>Resume / CV</FieldLabel>
                <View
                  style={{
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: "#D6D4CC",
                    borderRadius: 16,
                    paddingVertical: 28,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    backgroundColor: "#FAFAF8",
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: surfaceSecondary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <StyledFeather name="upload" size={22} color="#8A8A82" />
                  </View>
                  <View style={{ alignItems: "center", gap: 2 }}>
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 14,
                        color: foreground,
                      }}
                    >
                      Upload Resume (PDF, DOC)
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: mutedForeground,
                      }}
                    >
                      Max 5MB • Drag & drop or click to browse
                    </Text>
                  </View>
                </View>
              </View>

              <View>
                <FieldLabel>Source (Optional)</FieldLabel>
                <View
                  style={{
                    ...inputStyle,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 14,
                      color: source === SOURCE_OPTIONS[0] ? "#8A8A82" : "#0E0F0C",
                    }}
                  >
                    {source}
                  </Text>
                  <StyledFeather name="chevron-down" size={16} color="#8A8A82" />
                </View>
              </View>

              <View>
                <FieldLabel>Initial Notes (Optional)</FieldLabel>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Interview feedback, notes, observations..."
                  placeholderTextColor="#8A8A82"
                  multiline
                  maxLength={500}
                  style={{
                    ...inputStyle,
                    minHeight: 80,
                    backgroundColor: "#FAFAF8",
                    textAlignVertical: "top",
                  }}
                />
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: mutedForeground,
                    marginTop: 4,
                    textAlign: "right",
                  }}
                >
                  {notes.length}/500 characters
                </Text>
              </View>
            </View>
          </ScrollView>

          <View
            style={{
              flexDirection: "row",
              gap: 12,
              marginTop: 24,
            }}
          >
            <Pressable
              onPress={() => handleClose(false)}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: background,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: foreground,
                }}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleClose(false)}
              style={({ pressed }) => ({
                flex: 2,
                opacity: pressed ? 0.9 : 1,
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: "#FF5A1F",
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                Add Candidate
              </Text>
            </Pressable>
          </View>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default AddCandidateDialog;
