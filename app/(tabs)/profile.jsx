import React, { useState } from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { ProfileHeader } from '@/components/blocks/ProfileHeader';
import { InfoCard } from '@/components/blocks/InfoCard';
import { Icon } from '@/components/ui/icon';

/**
 * Profile tab — Employee Profile 1.
 * Uses ScreenHeader (root variant) + HeroUI Card for the assets preview.
 */

const TABS = ['Personal', 'Job Info', 'Documents', 'Assets'];

export default function EmployeeProfile1() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const [activeTab, setActiveTab] = useState('Personal');

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader variant="root" showNotificationDot />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Profile Header */}
        <ProfileHeader
          name="Alex Chen"
          role="Senior Frontend Developer"
          status="Active"
          avatarInitial="A"
          onEditAvatar={() => {}}
        />

        {/* Navigation Tabs */}
        <View
          style={{
            backgroundColor: colors.surfaceContainerLowest,
            borderBottomWidth: 1,
            borderBottomColor: colors.surfaceBorder,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    marginRight: 8,
                    borderBottomWidth: 2,
                    borderBottomColor: isActive ? colors.primary : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: isActive ? 18 : 16,
                      lineHeight: 24,
                      fontWeight: isActive ? '600' : '400',
                      color: isActive ? colors.primary : colors.textSecondary,
                    }}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Tab Content: Personal */}
        {activeTab === 'Personal' && (
          <View style={{ padding: 16, gap: 16 }}>
            {/* Contact Information */}
            <InfoCard
              title="Contact Information"
              editLabel="Edit"
              onEdit={() => {}}
              rows={[
                { label: 'Email (Work)', value: 'alex.chen@unifera.io' },
                { label: 'Phone (Mobile)', value: '+1 (555) 019-2834' },
                { label: 'Location', value: 'San Francisco, CA Office' },
              ]}
            />

            {/* Assigned Assets — HeroUI Card */}
            <Card
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                  Assigned Assets
                </Text>
                <Pressable onPress={() => {}} hitSlop={8}>
                  <Text style={{ fontSize: 14, fontWeight: '600', letterSpacing: 0.05, color: colors.primary }}>
                    View All
                  </Text>
                </Pressable>
              </View>

              <View style={{ gap: 12 }}>
                {/* MacBook */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 8, borderRadius: 8 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.surfaceVariant,
                    }}
                  >
                    <Icon icon="material-community:laptop" size={22} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                      MacBook Pro 14"
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '500', letterSpacing: 0.05, color: colors.textSecondary }}>
                      AST-MBP-2023-41
                    </Text>
                  </View>
                </View>

                {/* iPhone */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 8, borderRadius: 8 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.surfaceVariant,
                    }}
                  >
                    <Icon icon="material-community:cellphone" size={22} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                      iPhone 13 Pro
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '500', letterSpacing: 0.05, color: colors.textSecondary }}>
                      AST-PHN-2022-89
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
