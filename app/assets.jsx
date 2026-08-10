import React from 'react';
import { View, ScrollView, Pressable, TextInput, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const STATS = [
  { label: 'Total', value: 124, tone: 'info' },
  { label: 'Assigned', value: 98, tone: 'info' },
  { label: 'In Stock', value: 22, tone: 'info' },
  { label: 'Disposed', value: 4, tone: 'danger' },
];

const ASSETS = [
  { id: 'AST-001', name: 'MacBook Pro 14"', status: 'Assigned', assignee: 'Alex Chen', category: 'Laptop', icon: 'laptop' },
  { id: 'AST-042', name: 'iPhone 13 Pro', status: 'Assigned', assignee: 'Sarah Jenkins', category: 'Phone', icon: 'phone' },
  { id: 'AST-085', name: 'Dell 27" Monitor', status: 'In Stock', assignee: 'Unassigned', category: 'Monitor', icon: 'monitor' },
  { id: 'AST-012', name: 'MacBook Air M2', status: 'Returned', assignee: 'Unassigned', category: 'Laptop', icon: 'laptop' },
];

function getAssetIcon(icon, size, color) {
  switch (icon) {
    case 'laptop':   return <Icon icon="material-community:laptop" size={size} color={color} />;
    case 'phone':    return <Icon icon="material-community:cellphone" size={size} color={color} />;
    case 'monitor':  return <Icon icon="material-community:monitor" size={size} color={color} />;
    default:         return <Icon icon="material-community:package-variant-closed" size={size} color={color} />;
  }
}

const STATUS_TONES = {
  Assigned: { bg: 'rgba(59,130,246,0.10)', text: '#3B82F6' },
  'In Stock': { bg: 'rgba(16,185,129,0.10)', text: '#10B981' },
  Returned: { bg: 'rgba(115,118,134,0.10)', text: '#737686' },
};

export default function AssetManagement() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Assets" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}
      >
        {/* Page Title */}
        <View style={{ gap: 4 }}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ fontSize: 32, lineHeight: 40, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700' }}
          >
            Assets
          </Text>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
            Track and manage company assets and equipment.
          </Text>
        </View>

        {/* ── Stats Horizontal Scroll ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingBottom: 4 }}
        >
          {STATS.map((stat) => {
            const statColor = stat.tone === 'danger' ? colors.statusDanger : colors.primary;
            return (
              <Card
                key={stat.label}
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.surfaceBorder,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 16,
                  alignItems: 'center',
                  minWidth: 100,
                }}
              >
                <Text style={{ fontSize: 24, lineHeight: 32, color: statColor, fontWeight: '700' }}>
                  {stat.value}
                </Text>
                <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, fontWeight: '500', marginTop: 4 }}>
                  {stat.label}
                </Text>
              </Card>
            );
          })}
        </ScrollView>

        {/* ── Search + Filter ── */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              borderRadius: 12,
              borderWidth: 1,
              paddingHorizontal: 12,
              height: 44,
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
            }}
          >
            <Icon icon="material-community:magnify" size={18} color={colors.onSurfaceVariant} />
            <TextInput
              placeholder="Search assets..."
              placeholderTextColor={colors.outlineVariant}
              style={{
                flex: 1,
                marginLeft: 8,
                fontSize: 14,
                color: colors.textPrimary,
                height: 44,
                paddingVertical: 0,
              }}
            />
          </View>
          <Pressable
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 12,
              borderWidth: 1,
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              opacity: pressed ? 0.8 : 1,
            })}
            hitSlop={8}
          >
            <Icon icon="material-community:tune" size={18} color={colors.onSurfaceVariant} />
          </Pressable>
        </View>

        {/* ── Asset Cards ── */}
        <View style={{ gap: 12 }}>
          {ASSETS.map((asset) => {
            const badge = STATUS_TONES[asset.status] || STATUS_TONES.Returned;
            return (
              <Card
                key={asset.id}
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.surfaceBorder,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 16,
                  gap: 12,
                }}
              >
                {/* Top row: Icon + Name + Status Badge */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(0, 74, 198, 0.10)',
                    }}
                  >
                    {getAssetIcon(asset.icon, 22, colors.primary)}
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: 16, lineHeight: 22, color: colors.textPrimary, fontWeight: '600' }}>
                      {asset.name}
                    </Text>
                    <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, letterSpacing: 0.05, fontWeight: '500' }}>
                      {asset.id}
                    </Text>
                  </View>

                  <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: badge.bg }}>
                    <Text style={{ fontSize: 12, lineHeight: 16, color: badge.text, fontWeight: '600' }}>
                      {asset.status}
                    </Text>
                  </View>
                </View>

                {/* Bottom row: Category + Assignee */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                    {asset.category}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon icon="material-community:account-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                      {asset.assignee}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>

      {/* FAB — bottom-right */}
      <View style={{ position: 'absolute', right: 20, bottom: 24, zIndex: 40, elevation: 8 }}>
        <Pressable
          onPress={() => {}}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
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
    </View>
  );
}
