import React, { useState } from 'react';
import { View, ScrollView, Pressable, TextInput, Text } from 'react-native';
import { Card, Avatar } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

/**
 * Organizational Chart
 *
 * Uses ScreenHeader (root variant) + HeroUI Card / Avatar for every
 * surface so the look matches the rest of the app.
 */

const SEGMENTS = ['People View', 'Department View'];

const BREADCRUMBS = ['Unifera Corp', 'Operations', 'Alexander Mercer'];

const REPORTING_TO = {
  name: 'Elena Rodriguez',
  role: 'COO',
  initials: 'ER',
  online: true,
};

const CURRENT_USER = {
  name: 'Alexander Mercer',
  role: 'Head of Operations',
  initials: 'AM',
  directReports: 8,
};

const DIRECT_REPORTS = [
  { name: 'Sophie Lee', role: 'Ops Manager', initials: 'SL', directReports: 4 },
  { name: 'Rohan Gupta', role: 'Logistics Lead', initials: 'RG', directReports: 2 },
  { name: 'Amara El-Amin', role: 'Compliance Officer', initials: 'AE' },
  { name: 'Carlos Ortiz', role: 'Safety Coordinator', initials: 'CO' },
];

export default function OrgChart() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  const [activeSegment, setActiveSegment] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader variant="root" showNotificationDot />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 16 }}>
          {/* ── Search Input ── */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              borderRadius: 8,
              paddingHorizontal: 12,
              height: 44,
              backgroundColor: colors.surfaceContainerLow,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
            }}
          >
            <Icon icon="material-community:magnify" size={18} color={colors.onSurfaceVariant} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search people or departments..."
              placeholderTextColor={colors.onSurfaceVariant}
              style={{
                flex: 1,
                marginLeft: 8,
                fontSize: 14,
                color: colors.onSurface,
                paddingVertical: 0,
              }}
            />
          </View>

          {/* ── Segmented Control ── */}
          <View
            style={{
              flexDirection: 'row',
              borderRadius: 8,
              overflow: 'hidden',
              backgroundColor: colors.surfaceContainerLow,
            }}
          >
            {SEGMENTS.map((seg, idx) => {
              const isActive = activeSegment === idx;
              return (
                <Pressable
                  key={seg}
                  onPress={() => setActiveSegment(idx)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isActive ? colors.primaryContainer : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '600',
                      color: isActive ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                    }}
                  >
                    {seg}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* ── Hierarchy Breadcrumbs ── */}
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            {BREADCRUMBS.map((crumb, idx) => {
              const isLast = idx === BREADCRUMBS.length - 1;
              return (
                <View key={crumb} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {idx > 0 && (
                    <Icon
                      icon="material-community:chevron-right"
                      size={14}
                      color={colors.onSurfaceVariant}
                    />
                  )}
                  <Pressable onPress={() => {}} hitSlop={4}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: isLast ? '600' : '400',
                        color: isLast ? colors.primary : colors.onSurfaceVariant,
                        marginHorizontal: 2,
                      }}
                    >
                      {crumb}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* ── REPORTING TO Section ── */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
              }}
            >
              Reporting To
            </Text>
            <Card
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 10,
                padding: 12,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View>
                  <Avatar size="sm" color="default">
                    <Avatar.Image source={undefined} />
                    <Avatar.Fallback style={{ backgroundColor: colors.secondaryContainer }}>
                      <Text style={{ fontSize: 14, color: colors.onSecondaryContainer, fontWeight: '700' }}>
                        {REPORTING_TO.initials}
                      </Text>
                    </Avatar.Fallback>
                  </Avatar>
                  {REPORTING_TO.online && (
                    <View
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: colors.statusSuccess,
                        borderWidth: 2,
                        borderColor: colors.surfaceContainerLowest,
                      }}
                    />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                    {REPORTING_TO.name}
                  </Text>
                  <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary, fontWeight: '500' }}>
                    {REPORTING_TO.role}
                  </Text>
                </View>
                <Pressable onPress={() => {}} hitSlop={8}>
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(0, 74, 198, 0.10)',
                    }}
                  >
                    <Icon icon="material-community:chevron-up" size={16} color={colors.primary} />
                  </View>
                </Pressable>
              </View>
            </Card>
          </View>

          {/* ── Current User (YOU) Card ── */}
          <View style={{ position: 'relative' }}>
            <View
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                zIndex: 10,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: colors.primary,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  color: colors.onPrimary,
                  letterSpacing: 0.05,
                }}
              >
                YOU
              </Text>
            </View>
            <Card
              style={{
                backgroundColor: 'rgba(0, 74, 198, 0.06)',
                borderColor: colors.primaryContainer,
                borderWidth: 2,
                borderRadius: 10,
                padding: 16,
                gap: 6,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar size="md" color="default">
                  <Avatar.Image source={undefined} />
                  <Avatar.Fallback style={{ backgroundColor: colors.primaryContainer }}>
                    <Text style={{ fontSize: 18, color: colors.onPrimaryContainer, fontWeight: '700' }}>
                      {CURRENT_USER.initials}
                    </Text>
                  </Avatar.Fallback>
                </Avatar>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, lineHeight: 22, color: colors.textPrimary, fontWeight: '700' }}>
                    {CURRENT_USER.name}
                  </Text>
                  <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary, fontWeight: '500' }}>
                    {CURRENT_USER.role}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <Icon icon="material-community:account-group-outline" size={14} color={colors.primary} />
                <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>
                  {CURRENT_USER.directReports} Direct Reports
                </Text>
              </View>
            </Card>
          </View>

          {/* ── DIRECT REPORTS Section ── */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
              }}
            >
              Direct Reports
            </Text>
            <View style={{ gap: 10 }}>
              {DIRECT_REPORTS.map((person) => (
                <Card
                  key={person.name}
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.surfaceBorder,
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar size="sm" color="default">
                      <Avatar.Image source={undefined} />
                      <Avatar.Fallback style={{ backgroundColor: colors.secondaryContainer }}>
                        <Text style={{ fontSize: 14, color: colors.onSecondaryContainer, fontWeight: '700' }}>
                          {person.initials}
                        </Text>
                      </Avatar.Fallback>
                    </Avatar>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                        {person.name}
                      </Text>
                      <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary, fontWeight: '500' }}>
                        {person.role}
                      </Text>
                    </View>
                    {person.directReports != null && (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 999,
                          backgroundColor: 'rgba(0, 74, 198, 0.10)',
                        }}
                      >
                        <Icon icon="material-community:account-group-outline" size={12} color={colors.primary} />
                        <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '600' }}>
                          {person.directReports}
                        </Text>
                      </View>
                    )}
                  </View>
                </Card>
              ))}
            </View>
          </View>

          {/* ── View All Reports Button ── */}
          <Pressable
            onPress={() => {}}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              paddingVertical: 12,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.outline,
              borderStyle: 'dashed',
              backgroundColor: 'transparent',
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Icon icon="material-community:account-group-outline" size={16} color={colors.primary} />
            <Text style={{ fontSize: 14, color: colors.primary, fontWeight: '600' }}>
              View All Reports ({CURRENT_USER.directReports})
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
