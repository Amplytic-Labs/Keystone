import React, { useState } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { Switch, ControlField, Label, Description } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  SettingsBadge,
  SettingsButton,
  SettingsCard,
  SettingsInputField,
  SettingsSectionHeader,
} from "./SettingsControls";
import { LOCATIONS } from "./data";
import type { CompanyLocation } from "./types";

const StyledFeather = withUniwind(Feather);

const LocationsTab = () => {
  const [locations, setLocations] = useState<CompanyLocation[]>(LOCATIONS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    phone: "",
    capacity: "",
    isPrimary: false,
  });

  const closeModal = () => {
    setShowAddModal(false);
    setNewLocation({
      name: "",
      address: "",
      phone: "",
      capacity: "",
      isPrimary: false,
    });
  };

  const handleAddLocation = () => {
    if (!newLocation.name.trim()) return;
    const loc: CompanyLocation = {
      id: Date.now().toString(),
      name: newLocation.name,
      address: newLocation.address,
      isPrimary: newLocation.isPrimary,
      phone: newLocation.phone || undefined,
    };
    if (loc.isPrimary) {
      setLocations(locations.map((l) => ({ ...l, isPrimary: false })));
    }
    setLocations([...locations, loc]);
    closeModal();
  };

  return (
    <View style={{ gap: 8 }}>
      <SettingsCard>
        <SettingsSectionHeader title={`Office Locations (${locations.length})`} />

        {locations.map((location, index) => (
          <View
            key={location.id}
            style={{
              paddingVertical: 16,
              borderBottomWidth: index < locations.length - 1 ? 1 : 0,
              borderBottomColor: "#F4F2EC",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  flex: 1,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: location.isPrimary
                      ? "rgba(255, 90, 31, 0.10)"
                      : "#F4F2EC",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather
                    name="map-pin"
                    size={18}
                    color={location.isPrimary ? "#FF5A1F" : "#8A8A82"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-SemiBold",
                        fontSize: 15,
                        color: "#0E0F0C",
                        lineHeight: 20,
                      }}
                    >
                      {location.name}
                    </Text>
                    {location.isPrimary && (
                      <SettingsBadge text="Primary" color="#FF5A1F" />
                    )}
                  </View>
                  {location.employeeCount !== undefined && (
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: "#8A8A82",
                        marginTop: 2,
                      }}
                    >
                      {location.employeeCount}{" "}
                      {location.name === "Remote"
                        ? "remote workers"
                        : "employees"}
                    </Text>
                  )}
                </View>
              </View>
              <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
            </View>

            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "#8A8A82",
                lineHeight: 18,
                paddingLeft: 50,
                marginBottom: location.phone ? 6 : 0,
              }}
            >
              {location.address}
            </Text>

            {location.phone && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingLeft: 50,
                }}
              >
                <StyledFeather name="phone" size={12} color="#8A8A82" />
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: "#8A8A82",
                  }}
                >
                  {location.phone}
                </Text>
              </View>
            )}
          </View>
        ))}
      </SettingsCard>

      <View style={{ paddingHorizontal: 4 }}>
        <SettingsButton
          label="Add Location"
          variant="outline"
          iconName="plus"
          fullWidth
          onPress={() => setShowAddModal(true)}
        />
      </View>

      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              padding: 24,
              width: "100%",
              maxWidth: 360,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: "#0E0F0C",
                marginBottom: 20,
              }}
            >
              Add New Location
            </Text>

            <SettingsInputField
              label="Location Name *"
              value={newLocation.name}
              onChangeText={(v) => setNewLocation({ ...newLocation, name: v })}
              placeholder="e.g., London Office"
              iconName="map-pin"
            />
            <SettingsInputField
              label="Address *"
              value={newLocation.address}
              onChangeText={(v) =>
                setNewLocation({ ...newLocation, address: v })
              }
              placeholder="Full address..."
              iconName="map-pin"
              multiline
            />
            <SettingsInputField
              label="Phone (Optional)"
              value={newLocation.phone}
              onChangeText={(v) => setNewLocation({ ...newLocation, phone: v })}
              placeholder="+1 (555) 000-0000"
              iconName="phone"
              keyboardType="phone-pad"
            />
            <SettingsInputField
              label="Capacity (Optional)"
              value={newLocation.capacity}
              onChangeText={(v) =>
                setNewLocation({ ...newLocation, capacity: v })
              }
              placeholder="Max employees..."
              iconName="users"
              keyboardType="numeric"
            />

            <ControlField
              isSelected={newLocation.isPrimary}
              onSelectedChange={(value: boolean) =>
                setNewLocation({
                  ...newLocation,
                  isPrimary: value,
                })
              }
              animation="disable-all"
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 14,
                borderTopWidth: 1,
                borderTopColor: "#F4F2EC",
                marginTop: 8,
              }}
            >
              <View>
                <Label>
                  <Label.Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 14,
                      color: "#0E0F0C",
                    }}
                  >
                    Set as Primary Location
                  </Label.Text>
                </Label>
                <Description
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: "#8A8A82",
                    marginTop: 2,
                  }}
                >
                  Main office address
                </Description>
              </View>
              <ControlField.Indicator>
                <Switch animation="disable-all" className="w-[44px] h-[26px]">
                  <Switch.Thumb className="w-[20px] h-[20px]" animation={false} />
                </Switch>
              </ControlField.Indicator>
            </ControlField>

            <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label="Cancel"
                  variant="outline"
                  fullWidth
                  onPress={closeModal}
                />
              </View>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label="Add Location"
                  variant="primary"
                  fullWidth
                  onPress={handleAddLocation}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default LocationsTab;
