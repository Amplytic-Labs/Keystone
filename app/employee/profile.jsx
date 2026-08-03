import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { ProfileHeader } from '../../components/blocks/ProfileHeader';
import { InfoCard } from '../../components/blocks/InfoCard';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  Laptop,
  Smartphone,
  LayoutDashboard,
  Calendar,
  Users,
  User,
} from 'lucide-react-native';

/**
 * Employee Profile 1 — Screen 3
 *
 * From stitch code (employee_profile_1/code.html):
 *   - TopAppBar (h-12)
 *   - ProfileHeader: avatar + edit, "Alex Chen", "Senior Frontend Developer", "Active" pill
 *   - Nav tabs: Personal (active), Job Info, Documents, Assets
 *   - Contact Information InfoCard
 *   - Assigned Assets InfoCard (preview with asset rows)
 *   - BottomNavBar (Profile tab active)
 */

const TABS = ['Personal', 'Job Info', 'Documents', 'Assets'];

export default function EmployeeProfile1() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const [activeTab, setActiveTab] = useState('Personal');

  const navTabs = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <LayoutDashboard size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'leave',
      label: 'Leave',
      icon: <Calendar size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <Calendar size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'recruit',
      label: 'Recruit',
      icon: <Users size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <Users size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: <User size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <User size={20} color={colors.onSecondaryContainer} />,
    },
  ];

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      {/* TopAppBar */}
      <TopAppBar onMenuPress={() => {}} onNotificationPress={() => {}} />

      <ScrollView
        className="flex-1"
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
          className="border-b border-outline-variant bg-surface-container-lowest"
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
                  className="px-4 py-3 mr-2"
                  style={{
                    borderBottomWidth: 2,
                    borderBottomColor: isActive ? colors.primary : 'transparent',
                  }}
                >
                  <Text
                    className={isActive ? 'font-semibold' : 'font-normal'}
                    style={{
                      fontSize: isActive ? 18 : 16,
                      lineHeight: 24,
                      color: isActive ? colors.primary : colors.secondary,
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
          <View className="p-4 gap-4">
            {/* Contact Information */}
            <InfoCard
              title="Contact Information"
              editLabel="Edit"
              onEdit={() => {}}
              rows={[
                { label: 'Email (Work)', value: 'alex.chen@loomis.io' },
                { label: 'Phone (Mobile)', value: '+1 (555) 019-2834' },
                { label: 'Location', value: 'San Francisco, CA Office' },
              ]}
            />

            {/* Assigned Assets */}
            <View className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4">
              <View className="flex-row justify-between items-center mb-2">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
                >
                  Assigned Assets
                </Text>
                <Pressable onPress={() => {}} className="active:opacity-70">
                  <Text
                    className="font-medium"
                    style={{ fontSize: 14, letterSpacing: 0.05, color: colors.primary }}
                  >
                    View All
                  </Text>
                </Pressable>
              </View>

              <View className="gap-3">
                {/* MacBook */}
                <View className="flex-row items-center gap-4 p-2 rounded-lg">
                  <View
                    className="w-10 h-10 rounded items-center justify-center"
                    style={{ backgroundColor: colors.surfaceVariant }}
                  >
                    <Laptop size={22} color={colors.secondary} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                    >
                      MacBook Pro 14"
                    </Text>
                    <Text
                      className="font-medium"
                      style={{ fontSize: 14, letterSpacing: 0.05, color: colors.secondary }}
                    >
                      AST-MBP-2023-41
                    </Text>
                  </View>
                </View>

                {/* iPhone */}
                <View className="flex-row items-center gap-4 p-2 rounded-lg">
                  <View
                    className="w-10 h-10 rounded items-center justify-center"
                    style={{ backgroundColor: colors.surfaceVariant }}
                  >
                    <Smartphone size={22} color={colors.secondary} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                    >
                      iPhone 13 Pro
                    </Text>
                    <Text
                      className="font-medium"
                      style={{ fontSize: 14, letterSpacing: 0.05, color: colors.secondary }}
                    >
                      AST-PHN-2022-89
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Nav — Profile active */}
      <View className="absolute bottom-0 left-0 right-0 z-50">
        <BottomNavBar
          tabs={navTabs}
          activeTab="profile"
          onTabPress={() => {}}
        />
      </View>
    </View>
  );
}
