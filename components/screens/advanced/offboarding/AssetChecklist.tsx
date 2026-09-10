import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { useThemeColor } from "heroui-native";
import { formatDate, type OffboardingAsset } from "./data";

type Props = { assets: OffboardingAsset[]; onMarkReturned: (a: OffboardingAsset) => void; busyAssetId?: string | null };

const AssetChecklist = ({ assets, onMarkReturned, busyAssetId }: Props) => {
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const handleReturn = (a: OffboardingAsset) => Alert.alert("Mark Returned", `Mark "${a.asset_name}" as returned?`, [{ text: "Cancel", style: "cancel" }, { text: "Mark Returned", onPress: () => onMarkReturned(a) }]);
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 17, color: foreground, marginBottom: 12 }}>Asset Return Checklist</Text>
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 16, gap: 12 }}>
        {assets.length === 0 ? <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, paddingVertical: 16, textAlign: "center" }}>No assets to return.</Text> : assets.map((a) => (
          <View key={a.$id} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#EBE8E0" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{a.asset_name}</Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{a.is_returned ? `Returned ${formatDate(a.returned_at)}` : "Pending return"}</Text>
            </View>
            {!a.is_returned && <Pressable onPress={() => handleReturn(a)} disabled={busyAssetId === a.$id} style={({ pressed }) => ({ opacity: pressed ? 0.85 : busyAssetId === a.$id ? 0.5 : 1, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, backgroundColor: "rgba(34,197,94,0.1)", borderWidth: 1, borderColor: "rgba(34,197,94,0.3)" })}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: "#16A34A" }}>Return</Text></Pressable>}
          </View>
        ))}
      </View>
    </View>
  );
};
export default AssetChecklist;
