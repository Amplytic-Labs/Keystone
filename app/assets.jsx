import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, ScrollView, Pressable, TextInput } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { hexToRgba } from '@/lib/color-utils';
import { TopAppBar } from '@/components/blocks/TopAppBar';
import { Icon } from '@/components/ui/icon';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const STATS = [
  { label: 'Total', value: 124, colorKey: 'primary' },
  { label: 'Assigned', value: 98, colorKey: 'primary' },
  { label: 'In Stock', value: 22, colorKey: 'primary' },
  { label: 'Disposed', value: 4, colorKey: 'error' },
];

const ASSETS = [
  {
    id: 'AST-001',
    name: 'MacBook Pro 14"',
    status: 'Assigned',
    assignee: 'Alex Chen',
    category: 'Laptop',
    icon: 'laptop',
  },
  {
    id: 'AST-042',
    name: 'iPhone 13 Pro',
    status: 'Assigned',
    assignee: 'Sarah Jenkins',
    category: 'Phone',
    icon: 'phone',
  },
  {
    id: 'AST-085',
    name: 'Dell 27" Monitor',
    status: 'In Stock',
    assignee: 'Unassigned',
    category: 'Monitor',
    icon: 'monitor',
  },
  {
    id: 'AST-012',
    name: 'MacBook Air M2',
    status: 'Returned',
    assignee: 'Unassigned',
    category: 'Laptop',
    icon: 'laptop',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getAssetIcon(icon, size, color) {
  switch (icon) {
    case 'laptop':
      return <Icon icon="material-community:laptop" size={size} color={color} />;
    case 'phone':
      return <Icon icon="material-community:cellphone" size={size} color={color} />;
    case 'monitor':
      return <Icon icon="material-community:monitor" size={size} color={color} />;
    default:
      return <Icon icon="material-community:package-variant-closed" size={size} color={color} />;
  }
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function AssetManagement() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const insets = useSafeAreaInsets();

  const statusBadgeStyle = (status) => {
    if (status === 'Assigned') {
      return {
        bg: colors.primaryFixed,
        text: colors.onPrimaryFixed,
      };
    }
    // In Stock, Returned
    return {
      bg: colors.surfaceVariant,
      text: colors.onSurfaceVariant,
    };
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* TopAppBar */}
      <TopAppBar
        title="Assets"
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* Main scrollable content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="px-4 py-4 gap-4">
          {/* Page Title */}
          <View className="gap-1">
            <Text
              className="font-bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              Assets
            </Text>
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}
            >
              Track and manage company assets and equipment.
            </Text>
          </View>

          {/* ── Stats Horizontal Scroll ── */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingHorizontal: 0, paddingBottom: 4 }}
          >
            {STATS.map((stat) => {
              const statColor = stat.colorKey === 'error' ? colors.error : colors.primary;
              return (
                <View
                  key={stat.label}
                  className="border rounded-xl p-4 items-center"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                    minWidth: 100,
                  }}
                >
                  <Text
                    className="font-bold"
                    style={{ fontSize: 24, lineHeight: 32, color: statColor }}
                  >
                    {stat.value}
                  </Text>
                  <Text
                    className="font-medium"
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant, marginTop: 4 }}
                  >
                    {stat.label}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          {/* ── Search + Filter ── */}
          <View className="flex-row items-center gap-3">
            <View
              className="flex-1 flex-row items-center rounded-xl border px-3"
              style={{
                height: 44,
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              }}
            >
              <Icon icon="material-community:magnify" size={18} color={colors.onSurfaceVariant} />
              <TextInput
                placeholder="Search assets..."
                placeholderTextColor={hexToRgba(colors.onSurfaceVariant, 0.5)}
                className="flex-1 ml-2"
                style={{
                  fontSize: 14,
                  color: colors.onSurface,
                  height: 44,
                  paddingVertical: 0,
                }}
              />
            </View>
            <Pressable
              className="items-center justify-center rounded-xl border active:opacity-80"
              style={{
                width: 44,
                height: 44,
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              }}
              hitSlop={8}
            >
              <Icon icon="material-community:tune" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
          </View>

          {/* ── Asset Cards ── */}
          <View className="gap-3">
            {ASSETS.map((asset) => {
              const badge = statusBadgeStyle(asset.status);
              return (
                <View
                  key={asset.id}
                  className="border rounded-xl p-4 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Top row: Icon + Name + Status Badge */}
                  <View className="flex-row items-center gap-3">
                    {/* Category Icon */}
                    <View
                      className="items-center justify-center rounded-xl"
                      style={{
                        width: 44,
                        height: 44,
                        backgroundColor: hexToRgba(colors.primary, 0.12),
                      }}
                    >
                      {getAssetIcon(asset.icon, 22, colors.primary)}
                    </View>

                    {/* Name + ID */}
                    <View className="flex-1 gap-0.5">
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 16, lineHeight: 22, color: colors.onSurface }}
                      >
                        {asset.name}
                      </Text>
                      <Text
                        style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                      >
                        {asset.id}
                      </Text>
                    </View>

                    {/* Status Badge */}
                    <View
                      className="rounded-full px-3 py-1"
                      style={{ backgroundColor: badge.bg }}
                    >
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 12, lineHeight: 16, color: badge.text }}
                      >
                        {asset.status}
                      </Text>
                    </View>
                  </View>

                  {/* Bottom row: Category + Assignee */}
                  <View className="flex-row items-center justify-between">
                    <Text
                      style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                    >
                      {asset.category}
                    </Text>
                    <View className="flex-row items-center gap-1.5">
                      <Icon icon="material-community:account-outline" size={14} color={colors.onSurfaceVariant} />
                      <Text
                        style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                      >
                        {asset.assignee}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* FAB — bottom-right */}
      <View
        className="absolute right-6 bottom-24 z-40"
        style={{ elevation: 8 }}
      >
        <Pressable
          onPress={() => {}}
          className="w-14 h-14 rounded-full items-center justify-center active:opacity-80"
          style={{
            backgroundColor: colors.primaryContainer,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <Icon icon="material-community:plus" size={24} color={colors.onPrimaryContainer} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
