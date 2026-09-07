import React from "react";
import { View, Text } from "react-native";
import { useThemeColor } from "heroui-native";
import Feather from "@react-native-vector-icons/feather";
import { withUniwind } from "uniwind";
import { PIPELINE_STEPS, stepStatus } from "./data";

const StyledFeather = withUniwind(Feather);

type Props = { currentStep: string };

const OffboardingPipeline = ({ currentStep }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 12 }}>Pipeline</Text>
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 16 }}>
        {PIPELINE_STEPS.map((step, i) => {
          const status = stepStatus(currentStep, step.id);
          const isLast = i === PIPELINE_STEPS.length - 1;
          return (
            <View key={step.id} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
              <View style={{ alignItems: "center" }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: status === "completed" ? "#22C55E" : status === "current" ? "#FF5A1F" : "#EBE8E0", alignItems: "center", justifyContent: "center" }}>
                  {status === "completed" ? <StyledFeather name="check" size={16} color="#FFFFFF" /> : <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 12, color: status === "current" ? "#FFFFFF" : "#8A8A82" }}>{step.order}</Text>}
                </View>
                {!isLast && <View style={{ width: 2, height: 28, backgroundColor: status === "completed" ? "#22C55E" : "#EBE8E0" }} />}
              </View>
              <View style={{ flex: 1, paddingBottom: isLast ? 0 : 20 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: status === "pending" ? muted : foreground }}>{step.title}</Text>
                {status === "current" && <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: "#FF5A1F", marginTop: 2 }}>In progress</Text>}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};
export default OffboardingPipeline;
