import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { TicketRow, OrgUserRow } from "./data";
import { priorityStyle, statusStyle, categoryLabel, colorForUser, initialsFromName, timeAgoLabel } from "./data";

const StyledFeather = withUniwind(Feather);

type TicketCardProps = {
  ticket: TicketRow;
  creator?: OrgUserRow | null;
  assignee?: OrgUserRow | null;
  canManage?: boolean;
  currentUserId?: string;
  onPress?: (ticket: TicketRow) => void;
  onAssign?: (ticket: TicketRow) => void;
  onResolve?: (ticket: TicketRow) => void;
  onReopen?: (ticket: TicketRow) => void;
};

const TicketCard = ({ ticket, creator, assignee, canManage, currentUserId, onPress, onAssign, onResolve, onReopen }: TicketCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const priorityStyle_ = priorityStyle(ticket.priority);
  const statusStyle_ = statusStyle(ticket.status);
  const isResolved = ticket.status?.toLowerCase() === "resolved" || ticket.status?.toLowerCase() === "closed";
  const canResolve = (currentUserId && ticket.assigned_to === currentUserId) || canManage;
  const canReopen = (currentUserId && ticket.created_by === currentUserId) || canManage;
  const assigneeId = ticket.assigned_to || "";

  return (
    <Pressable
      onPress={() => onPress?.(ticket)}
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1, marginBottom: 12 })}
    >
      <Card
        className="bg-surface"
        style={{
          borderRadius: 20,
          padding: 16,
          gap: 12,
          borderLeftWidth: 4,
          borderLeftColor: priorityStyle_.border,
        }}
      >
        <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: priorityStyle_.dot,
              marginTop: 6,
            }}
          />

          <View style={{ flex: 1, gap: 8 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 11,
                  color: mutedForeground,
                  letterSpacing: 0.5,
                }}
                numberOfLines={1}
              >
                #{ticket.$id.slice(-6).toUpperCase()}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                {timeAgoLabel(ticket.created_at)}
              </Text>
            </View>

            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 15,
                color: foreground,
                lineHeight: 20,
              }}
            >
              {ticket.subject}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginTop: 4,
                flexWrap: "wrap",
              }}
            >
              <View
                style={{
                  backgroundColor: background,
                  borderRadius: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: foreground }}>
                  {categoryLabel(ticket.category)}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: statusStyle_.bg,
                  borderRadius: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: statusStyle_.color }}>
                  {statusStyle_.label}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: priorityStyle_.bg,
                  borderRadius: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: priorityStyle_.dot }}>
                  {priorityStyle_.label}
                </Text>
              </View>
            </View>
          </View>

          <View style={{ alignItems: "center", gap: 6 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: assignee ? colorForUser(assigneeId) : "#EBE8E0",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 11,
                  color: assignee ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {assignee ? initialsFromName(assignee.full_name) : "?"}
              </Text>
            </View>
            <StyledFeather name="chevron-right" size={16} color="#C4C4BC" />
          </View>
        </View>

        {creator ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: "#EBE8E0",
            }}
          >
            <StyledFeather name="user" size={12} color="#8A8A82" />
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground, flex: 1 }}>
              Reported by {creator.full_name || "Unknown"}
            </Text>
          </View>
        ) : null}

        {!isResolved ? (
          <View style={{ flexDirection: "row", gap: 8 }}>
            {canManage && !ticket.assigned_to ? (
              <Pressable
                onPress={() => onAssign?.(ticket)}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 10,
                  backgroundColor: "rgba(245, 158, 11, 0.1)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(245, 158, 11, 0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <StyledFeather name="user-plus" size={14} color="#D97706" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#D97706" }}>
                  Assign
                </Text>
              </Pressable>
            ) : null}
            {canResolve ? (
              <Pressable
                onPress={() => onResolve?.(ticket)}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 10,
                  backgroundColor: "rgba(34, 197, 94, 0.1)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(34, 197, 94, 0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                <StyledFeather name="check" size={14} color="#16A34A" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#16A34A" }}>
                  Resolve
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : canReopen ? (
          <Pressable
            onPress={() => onReopen?.(ticket)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              paddingVertical: 10,
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(59, 130, 246, 0.3)",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 6,
            })}
          >
            <StyledFeather name="rotate-ccw" size={14} color="#2563EB" />
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#2563EB" }}>
              Reopen
            </Text>
          </Pressable>
        ) : null}
      </Card>
    </Pressable>
  );
};

export default TicketCard;
