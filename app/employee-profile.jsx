import React from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { Card, Avatar, Button } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { InfoCard } from '@/components/blocks/InfoCard';
import { Icon } from '@/components/ui/icon';

/**
 * Employee Profile 2 — stack screen.
 * Uses ScreenHeader (stack) + HeroUI Card / Avatar / Button throughout.
 */

export default function EmployeeProfile2() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  /** Reusable bento-card wrapper built on HeroUI Card */
  const BentoCard = ({ title, editLabel, onEdit, children }) => (
    <Card
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
          {title}
        </Text>
        {editLabel && (
          <Pressable onPress={onEdit} hitSlop={8}>
            {({ pressed }) => (
              <Text style={{ fontSize: 14, fontWeight: '600', letterSpacing: 0.05, color: colors.primary, opacity: pressed ? 0.7 : 1 }}>
                {editLabel}
              </Text>
            )}
          </Pressable>
        )}
      </View>
      {children}
    </Card>
  );

  const LabelRow = ({ label, value }) => (
    <View style={{ marginBottom: 12 }}>
      <Text
        style={{
          fontSize: 11,
          lineHeight: 16,
          fontWeight: '700',
          letterSpacing: 0.08,
          color: colors.outline,
          textTransform: 'uppercase',
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary }}>
        {value}
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader variant="stack" title="Employee Profile" showNotificationDot />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* ─── Profile Header Section ─── */}
        <View style={{ alignItems: 'center', paddingTop: 24, paddingBottom: 16, paddingHorizontal: 16 }}>
          <View style={{ position: 'relative', marginBottom: 12 }}>
            <Avatar size="lg" color="default">
              <Avatar.Image source={undefined} />
              <Avatar.Fallback style={{ backgroundColor: colors.primaryContainer }}>
                <Text style={{ fontSize: 32, color: colors.onPrimaryContainer, fontWeight: '700' }}>AM</Text>
              </Avatar.Fallback>
            </Avatar>
            <View
              style={{
                position: 'absolute',
                bottom: 4,
                right: 4,
                width: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: colors.statusSuccess,
                borderWidth: 2.5,
                borderColor: colors.surface,
              }}
            />
          </View>

          <Text style={{ fontSize: 24, lineHeight: 32, color: colors.textPrimary, fontWeight: '700' }}>
            Alexander Mercer
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: colors.secondaryContainer,
              }}
            >
              <Text style={{ fontSize: 12, color: colors.onSecondaryContainer, fontWeight: '700', letterSpacing: 0.05 }}>
                EMP-0001
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: colors.textSecondary, fontWeight: '500' }}>
              Senior HR Associate
            </Text>
          </View>
        </View>

        {/* ─── Quick Status Grid ─── */}
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 16 }}>
          <Card
            style={{
              flex: 1,
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
                marginBottom: 6,
              }}
            >
              Status
            </Text>
            <View
              style={{
                alignSelf: 'flex-start',
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderRadius: 4,
                backgroundColor: colors.primaryContainer,
              }}
            >
              <Text style={{ fontSize: 12, color: colors.onPrimaryContainer, fontWeight: '600' }}>
                Active
              </Text>
            </View>
          </Card>

          <Card
            style={{
              flex: 1,
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              borderWidth: 1,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
                marginBottom: 6,
              }}
            >
              Joined
            </Text>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '500' }}>
              Jan 15, 2020
            </Text>
          </Card>
        </View>

        {/* ─── Personal Information ─── */}
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <InfoCard
            title="Personal Information"
            editLabel="Edit"
            onEdit={() => {}}
            rows={[
              { label: 'Email', value: 'alexander.mercer@unifera.io' },
              { label: 'Phone', value: '+1 (555) 234-5678' },
              { label: 'Date of Birth', value: 'March 22, 1988' },
              { label: 'Gender', value: 'Male' },
              { label: 'Home Address', value: '142 Oakwood Lane, Springfield, IL 62704' },
            ]}
          />
        </View>

        {/* ─── Employment Details ─── */}
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <BentoCard title="Employment Details" editLabel="Edit" onEdit={() => {}}>
            <LabelRow label="Department" value="Human Resources" />
            <LabelRow label="Branch" value="Corporate HQ — Springfield" />

            {/* Reporting Manager — custom row with avatar + chat icon */}
            <View style={{ marginBottom: 4 }}>
              <Text
                style={{
                  fontSize: 11,
                  lineHeight: 16,
                  fontWeight: '700',
                  letterSpacing: 0.08,
                  color: colors.outline,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Reporting Manager
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar size="sm" color="default">
                  <Avatar.Image source={undefined} />
                  <Avatar.Fallback style={{ backgroundColor: colors.secondaryContainer }}>
                    <Text style={{ fontSize: 14, color: colors.onSecondaryContainer, fontWeight: '700' }}>RJ</Text>
                  </Avatar.Fallback>
                </Avatar>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                    Rachel Johnson
                  </Text>
                </View>
                <Pressable onPress={() => {}} hitSlop={8}>
                  <Icon icon="material-community:message-outline" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          </BentoCard>
        </View>

        {/* ─── Documents ─── */}
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <BentoCard title="Documents" editLabel="View All" onEdit={() => {}}>
            {/* ID Proof */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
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
                <Icon icon="material-community:file-document-outline" size={20} color={colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                  ID Proof.pdf
                </Text>
                <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, fontWeight: '500', letterSpacing: 0.05 }}>
                  Uploaded Jan 15, 2020
                </Text>
              </View>
              <Pressable onPress={() => {}} hitSlop={8}>
                <Icon icon="material-community:download" size={18} color={colors.primary} />
              </Pressable>
            </View>

            <View style={{ height: 1, marginVertical: 4, backgroundColor: colors.outlineVariant }} />

            {/* Joining Letter */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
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
                <Icon icon="material-community:file-document-outline" size={20} color={colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                  Joining Letter.pdf
                </Text>
                <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, fontWeight: '500', letterSpacing: 0.05 }}>
                  Uploaded Jan 15, 2020
                </Text>
              </View>
              <Pressable onPress={() => {}} hitSlop={8}>
                <Icon icon="material-community:download" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </BentoCard>
        </View>

        {/* ─── Edit Profile Button ─── */}
        <View style={{ paddingHorizontal: 16, marginBottom: 24 }}>
          <Button
            variant="primary"
            size="lg"
            onPress={() => {}}
            style={{ borderRadius: 10, backgroundColor: colors.primary }}
          >
            <Button.Label style={{ fontSize: 16, fontWeight: '600', color: colors.onPrimary }}>
              Edit Profile
            </Button.Label>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
