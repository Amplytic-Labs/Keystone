import React, { useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { RadioGroup } from "heroui-native";
import type { QuickPoll, PollOption } from "./types";

const StyledFeather = withUniwind(Feather);

type QuickPollSectionProps = {
  poll: QuickPoll;
};

const QuickPollSection = ({ poll }: QuickPollSectionProps) => {
  const [selected, setSelected] = useState<string | undefined>(undefined);

  return (
    <View style={{ marginHorizontal: 24, marginTop: 24 }}>
      <View
        className="bg-surface rounded-[20px] p-[18px]"
        style={{ borderLeftWidth: 4, borderLeftColor: "#FF5A1F" }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(255, 90, 31, 0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="clipboard" size={16} color="#0E0F0C" />
          </View>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              fontWeight: 600,
              color: "#8A8A82",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Quick Poll of the Day
          </Text>
        </View>

        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 15,
            fontWeight: 600,
            color: "#0E0F0C",
            marginBottom: 16,
            lineHeight: 22,
          }}
        >
          {poll.question}
        </Text>

        <RadioGroup
          value={selected}
          onValueChange={setSelected}
          animation="disable-all"
        >
          <View style={{ gap: 10 }}>
            {poll.options.map((option: PollOption) => {
              const optionValue = String(option.id);
              const isSelected = selected === optionValue;
              return (
                <RadioGroup.Item
                  key={option.id}
                  value={optionValue}
                  className={isSelected ? "bg-background" : "bg-surface"}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderRadius: 12,
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? "#0E0F0C" : "#E3E0D7",
                  }}
                >
                  {({ isSelected: sel }) => (
                    <>
                      <Text style={{ fontSize: 18 }}>{option.emoji}</Text>
                      <Text
                        style={{
                          flex: 1,
                          fontFamily: "Inter-Medium",
                          fontSize: 14,
                          fontWeight: 500,
                          color: "#0E0F0C",
                        }}
                      >
                        {option.label}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "SpaceGrotesk-SemiBold",
                          fontSize: 13,
                          fontWeight: 600,
                          color: sel ? "#0E0F0C" : "#8A8A82",
                        }}
                      >
                        {option.votes}
                      </Text>
                      <View
                        style={{
                          width: 60,
                          height: 6,
                          backgroundColor: "#F4F2EC",
                          borderRadius: 9999,
                          overflow: "hidden",
                        }}
                      >
                        <View
                          style={{
                            width: `${option.percentage}%`,
                            height: "100%",
                            backgroundColor: sel ? "#0E0F0C" : "#FF5A1F",
                            borderRadius: 9999,
                          }}
                        />
                      </View>
                    </>
                  )}
                </RadioGroup.Item>
              );
            })}
          </View>
        </RadioGroup>

        <Text
          className="text-[12px] text-muted-foreground"
          style={{ marginTop: 14, textAlign: "center" }}
        >
          {poll.totalVotes} responses
        </Text>
      </View>
    </View>
  );
};

export default QuickPollSection;
