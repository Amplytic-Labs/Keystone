import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { type ImportType } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type UploadStepProps = {
  selectedType: ImportType | null;
  uploadedFile: string | null;
  onUpload: () => void;
  onDownloadTemplate: () => void;
  onDownloadSample: () => void;
};

const UploadStep = ({
  selectedType,
  uploadedFile,
  onUpload,
  onDownloadTemplate,
  onDownloadSample,
}: UploadStepProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  if (!selectedType) return null;
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 24, gap: 20 }}>
      <View
        style={{
          backgroundColor: surface,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 18,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: "#FFF5EF",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name={selectedType.iconName} size={20} color="#FF5A1F" />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
            }}
          >
            {selectedType.title}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {selectedType.description}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onUpload}
        style={({ pressed }) => ({
          backgroundColor: surface,
          borderRadius: 20,
          paddingVertical: 40,
          paddingHorizontal: 24,
          borderWidth: 2,
          borderColor: border,
          borderStyle: "dashed",
          alignItems: "center",
          opacity: pressed ? 0.92 : 1,
        })}
      >
        {!uploadedFile ? (
          <>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: background,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <StyledFeather name="upload" size={28} color="#8A8A82" />
            </View>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 15,
                color: foreground,
                marginBottom: 8,
              }}
            >
              Click to browse or drag file here
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: mutedForeground,
              }}
            >
              Supported formats: .csv, .xlsx, .xls
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: "#C4C4BE",
                marginTop: 12,
              }}
            >
              Max file size: 10MB
            </Text>
          </>
        ) : (
          <>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                backgroundColor: "rgba(34, 197, 94, 0.06)",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <StyledFeather name="file-text" size={32} color="#22C55E" />
            </View>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 15,
                color: foreground,
                marginBottom: 8,
              }}
            >
              {uploadedFile}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <StyledFeather name="check-circle" size={14} color="#22C55E" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: "#22C55E",
                }}
              >
                File ready for processing
              </Text>
            </View>
          </>
        )}
      </Pressable>

      <View
        style={{
          backgroundColor: surface,
          borderRadius: 16,
          padding: 20,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: mutedForeground,
            marginBottom: 16,
          }}
        >
          Don&apos;t have a template?
        </Text>
        <Pressable
          onPress={onDownloadTemplate}
          style={({ pressed }) => ({
            backgroundColor: "#FF5A1F",
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 20,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="download" size={16} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#FFFFFF",
            }}
          >
            Download CSV Template
          </Text>
        </Pressable>
        <Pressable
          onPress={onDownloadSample}
          hitSlop={8}
          style={{ marginTop: 12, paddingVertical: 8, paddingHorizontal: 12 }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 13,
              color: accent,
              textDecorationLine: "underline",
            }}
          >
            Download Sample Data
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default UploadStep;
