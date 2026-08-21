import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import {
  Dialog,
  Select,
  TextField,
  Input,
  Label,
  Button, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type NewRequestDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: () => void;
};

const purposeOptions = [
  { value: "client-meeting", label: "Client Meeting" },
  { value: "conference", label: "Conference" },
  { value: "training", label: "Training" },
  { value: "team-offsite", label: "Team Offsite" },
  { value: "other", label: "Other" },
];

const NewRequestDialog = ({ isOpen, onOpenChange, onSubmit }: NewRequestDialogProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [purpose, setPurpose] = useState<{ value: string; label: string } | undefined>(undefined);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Close />
          <Dialog.Title>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: foreground,
              }}
            >
              New Travel Request
            </Text>
          </Dialog.Title>
          <Dialog.Description>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 4,
              }}
            >
              Fill out the details below to submit a travel request for approval.
            </Text>
          </Dialog.Description>

          <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 16, marginTop: 16, paddingBottom: 12 }}>
              <TextField>
                <Label>Trip Title</Label>
                <Input
                  placeholder="e.g. SF Client Presentation"
                  value={title}
                  onChangeText={setTitle}
                />
              </TextField>

              <TextField>
                <Label>Destination</Label>
                <Input
                  placeholder="e.g. San Francisco"
                  value={destination}
                  onChangeText={setDestination}
                />
              </TextField>

              <View>
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 13,
                    color: foreground,
                    marginBottom: 6,
                  }}
                >
                  Purpose
                </Text>
                <Select value={purpose} onValueChange={setPurpose}>
                  <Select.Trigger variant="default" className="bg-surface border border-border">
                    <Select.Value placeholder="Select purpose" />
                    <Select.TriggerIndicator />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Overlay />
                    <Select.Content presentation="popover" width="trigger">
                      {purposeOptions.map((option) => (
                        <Select.Item
                          key={option.value}
                          value={option.value}
                          label={option.label}
                        />
                      ))}
                    </Select.Content>
                  </Select.Portal>
                </Select>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <TextField>
                    <Label>Start Date</Label>
                    <Input
                      placeholder="MM/DD/YYYY"
                      value={startDate}
                      onChangeText={setStartDate}
                    />
                  </TextField>
                </View>
                <View style={{ flex: 1 }}>
                  <TextField>
                    <Label>End Date</Label>
                    <Input
                      placeholder="MM/DD/YYYY"
                      value={endDate}
                      onChangeText={setEndDate}
                    />
                  </TextField>
                </View>
              </View>
            </View>
          </ScrollView>

          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginTop: 16,
            }}
          >
            <View style={{ flex: 1 }}>
              <Button
                variant="secondary"
                onPress={() => onOpenChange(false)}
                className="rounded-xl border border-border"
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: foreground,
                  }}
                >
                  Cancel
                </Text>
              </Button>
            </View>
            <View style={{ flex: 1 }}>
              <Button
                variant="primary"
                onPress={() => {
                  onSubmit?.();
                  onOpenChange(false);
                }}
                className="bg-accent rounded-xl"
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: "#FFFFFF",
                  }}
                >
                  Submit Request
                </Text>
              </Button>
            </View>
          </View>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
};

export default NewRequestDialog;

export { StyledFeather };
