import React, { useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, Alert, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { AdvancedHeader, AddFab } from "@/components/screens/advanced/_shared";
import { useThemeColor } from "heroui-native";
import { useSession, tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { useCachedQuery, invalidateCacheForTable } from "@/lib/local-cache/hooks";
import { useMembershipCache } from "@/lib/membership-cache";
import { Query, ID, Permission, Role } from "react-native-appwrite";
import { teamPermission, teamAllRoles, teamAdminRoles, selfPermission } from "@/lib/appwrite-helpers";

import {
  StatsRow,
  SearchAndFilter,
  FilterPills,
  TicketsList,
  TicketsTabStrip,
  TicketCard,
  AddTicketSheet,
  AssignSheet,
  ResolveSheet,
  computeStats,
  statusStyle,
  categoryLabel,
  timeAgoLabel,
  type TicketRow,
  type OrgUserRow,
  type TicketTab,
} from "@/components/screens/advanced/helpdesk";

const FEATURE_KEY = "helpdesk";

const HelpDeskScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile, isHR, isAdministrator, isOwner, enabledFeatures, membershipId } = useSession();
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const companyId = profile?.company_id || "";
  const { lookupMembership } = useMembershipCache(companyId);
  const userId = user?.$id || "";
  const canManage = isHR || isAdministrator || isOwner;
  const featureEnabled = enabledFeatures.includes(FEATURE_KEY);

  const [activeTab, setActiveTab] = useState<TicketTab>("my");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [assignTicket, setAssignTicket] = useState<TicketRow | null>(null);
  const [resolveTicket, setResolveTicket] = useState<TicketRow | null>(null);

  const { data: tickets, isLoading: ticketsLoading, hasMore, loadMore, refetch } = useCachedQuery<TicketRow>(
    "tickets",
    [Query.equal("company_id", companyId), Query.orderDesc("created_at"), Query.limit(25)],
    { ttlMs: 30_000, limit: 25 }
  );

  const { data: users } = useCachedQuery<OrgUserRow>(
    "users",
    [
      Query.equal("company_id", companyId),
      Query.equal("employment_status", "active"),
      Query.orderAsc("full_name"),
      Query.limit(100),
    ],
    { limit: 100 }
  );

  const userMap = useMemo(() => {
    const m: Record<string, OrgUserRow> = {};
    (users || []).forEach((u) => {
      m[u.$id] = u;
    });
    return m;
  }, [users]);

  const stats = useMemo(() => computeStats(tickets || []), [tickets]);

  const visibleTickets = useMemo(() => {
    let list = tickets || [];
    if (activeTab === "my") {
      list = list.filter((t) => t.created_by === userId);
    } else if (activeTab === "assigned") {
      list = list.filter((t) => t.assigned_to === userId);
    }
    if (!canManage && activeTab === "all") {
      list = list.filter((t) => t.created_by === userId || t.assigned_to === userId);
    }
    if (activeCategory !== "all") {
      list = list.filter((t) => t.category?.toLowerCase() === activeCategory);
    }
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter((t) => (t.subject || "").toLowerCase().includes(q));
    }
    return list;
  }, [tickets, activeTab, userId, activeCategory, searchQuery, canManage]);

  const handleAddTicket = async (payload: {
    subject: string;
    description: string;
    category: string;
    priority: string;
  }) => {
    if (!userId) {
      Alert.alert("Error", "You must be signed in to create a ticket.");
      return;
    }
    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: "tickets",
        rowId: ID.unique(),
        data: {
          company_id: companyId,
          created_by: userId,
          assigned_to: null,
          subject: payload.subject,
          description: payload.description,
          category: payload.category,
          priority: payload.priority,
          status: "open",
          resolution_notes: null,
          resolved_at: null,
          created_at: new Date().toISOString(),
        },
        permissions: [
          // Creator via Role.member — auto-revoked on offboarding
          ...selfPermission("read", membershipId, userId),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...selfPermission("update", membershipId, userId),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...selfPermission("delete", membershipId, userId),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to create ticket.");
      throw err;
    }
  };

  const handleAssign = async (assigneeId: string) => {
    if (!assignTicket) return;
    if (!canManage) {
      Alert.alert("Permission denied", "Only HR+ can assign tickets.");
      return;
    }
    try {
      // Update the ticket AND rewrite permissions to include the assignee.
      // Use Role.member for both creator and assignee — auto-revoked on offboarding.
      const creatorId = assignTicket.created_by || userId;
      const creatorMembershipId = lookupMembership(creatorId) || membershipId;
      const assigneeMembershipId = lookupMembership(assigneeId);
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "tickets",
        rowId: assignTicket.$id,
        data: {
          assigned_to: assigneeId,
          status: assignTicket.status === "open" ? "in_progress" : assignTicket.status,
        },
        permissions: [
          ...selfPermission("read", creatorMembershipId, creatorId),
          ...selfPermission("update", creatorMembershipId, creatorId),
          ...selfPermission("read", assigneeMembershipId, assigneeId),
          ...selfPermission("update", assigneeMembershipId, assigneeId),
          ...teamPermission("read", companyId, teamAllRoles()),
          ...teamPermission("update", companyId, teamAllRoles()),
          ...teamPermission("delete", companyId, teamAdminRoles()),
        ],
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to assign ticket.");
      throw err;
    }
  };

  const handleResolve = async (notes: string) => {
    if (!resolveTicket) return;
    const canResolve = resolveTicket.assigned_to === userId || canManage;
    if (!canResolve) {
      Alert.alert("Permission denied", "Only the assignee or HR+ can resolve this ticket.");
      return;
    }
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: "tickets",
        rowId: resolveTicket.$id,
        data: {
          status: "resolved",
          resolution_notes: notes || null,
          resolved_at: new Date().toISOString(),
        },
      });
      await refetch();
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to resolve ticket.");
      throw err;
    }
  };

  const handleReopen = useCallback(
    async (ticket: TicketRow) => {
      if (ticket.created_by !== userId && !canManage) {
        Alert.alert("Permission denied", "Only the ticket creator or HR+ can reopen it.");
        return;
      }
      try {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: "tickets",
          rowId: ticket.$id,
          data: {
            status: "open",
            resolved_at: null,
          },
        });
        await refetch();
      } catch (err: any) {
        Alert.alert("Error", err.message || "Failed to reopen ticket.");
      }
    },
    [userId, canManage]
  );

  const handlePressTicket = (ticket: TicketRow) => {
    const creator = userMap[ticket.created_by];
    const assignee = ticket.assigned_to ? userMap[ticket.assigned_to] : null;
    Alert.alert(
      ticket.subject,
      `${categoryLabel(ticket.category)} · ${statusStyle(ticket.status).label}\nReported by ${creator?.full_name || "Unknown"}${assignee ? `\nAssigned to ${assignee.full_name}` : "\nNot yet assigned"}\n\n${ticket.description}${ticket.resolution_notes ? `\n\nResolution: ${ticket.resolution_notes}` : ""}`,
      [
        { text: "OK" },
        ticket.created_by === userId
          ? {
              text: "Delete",
              style: "destructive",
              onPress: async () => {
                try {
                  await tablesDB.deleteRow({
                    databaseId: DATABASE_ID,
                    tableId: "tickets",
                    rowId: ticket.$id,
                  });
                  await refetch();
                } catch (err: any) {
                  Alert.alert("Error", err.message || "Failed to delete ticket.");
                }
              },
            }
          : null,
      ].filter(Boolean) as any[]
    );
  };

  if (!featureEnabled) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <AdvancedHeader title="Help Desk" subtitle="Support & Tickets" onBack={() => router.back()} />
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground, textAlign: "center" }}>
              Help Desk is disabled
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, textAlign: "center", marginTop: 8, lineHeight: 18 }}>
              Contact your company owner to enable the helpdesk feature.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={visibleTickets}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 24 }}>
              <TicketCard
                ticket={item}
                creator={userMap[item.created_by]}
                assignee={item.assigned_to ? userMap[item.assigned_to] : null}
                canManage={canManage}
                currentUserId={userId}
                onPress={handlePressTicket}
                onAssign={(t) => setAssignTicket(t)}
                onResolve={(t) => setResolveTicket(t)}
                onReopen={handleReopen}
              />
            </View>
          )}
          ListHeaderComponent={
            <View>
              <AdvancedHeader title="Help Desk" subtitle="Support & Tickets" onBack={() => router.back()} />
              <StatsRow stats={stats} />
              {/* Partial-data disclaimer: ticket counts (open/in-progress/
                  resolved-today) reflect the first 25 tickets (the loaded
                  page). For companies with more, tap Load More. */}
              {hasMore && (tickets?.length || 0) > 0 && (
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 6, paddingHorizontal: 20 }}>
                  Showing first {tickets?.length || 0} tickets — tap Load More for the rest.
                </Text>
              )}
              <SearchAndFilter query={searchQuery} onQueryChange={setSearchQuery} />
              <TicketsTabStrip value={activeTab} onChange={setActiveTab} />
              <FilterPills activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
              <TicketsList count={visibleTickets.length} title={activeTab === "my" ? "My tickets" : activeTab === "assigned" ? "Assigned to me" : "All tickets"} />
              {ticketsLoading ? (
                <View style={{ alignItems: "center", paddingVertical: 16 }}>
                  <ActivityIndicator color="#FF5A1F" size="small" />
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            !ticketsLoading ? (
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 40,
                  marginHorizontal: 24,
                  backgroundColor: surface,
                  borderRadius: 20,
                }}
              >
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted, textAlign: "center" }}>
                  {activeTab === "my"
                    ? "You haven't raised any tickets yet. Tap + to create one."
                    : activeTab === "assigned"
                    ? "No tickets are assigned to you."
                    : "No tickets found."}
                </Text>
              </View>
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 96 }}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={ticketsLoading}
          ListFooterComponent={
            hasMore ? (
              <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text>
              </Pressable>
            ) : null
          }
        />

        <AddFab onPress={() => setIsAddOpen(true)} color="#FF5A1F" iconColor="#FFFFFF" />
      </View>

      <AddTicketSheet isOpen={isAddOpen} onOpenChange={setIsAddOpen} onSubmit={handleAddTicket} />
      <AssignSheet
        isOpen={!!assignTicket}
        onOpenChange={(open) => {
          if (!open) setAssignTicket(null);
        }}
        ticket={assignTicket}
        candidates={users || []}
        onSubmit={handleAssign}
      />
      <ResolveSheet
        isOpen={!!resolveTicket}
        onOpenChange={(open) => {
          if (!open) setResolveTicket(null);
        }}
        ticket={resolveTicket}
        onSubmit={handleResolve}
      />
    </View>
  );
};

export default HelpDeskScreen;
