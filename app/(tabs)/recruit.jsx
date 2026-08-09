import React, { useState, useMemo } from 'react';
import { Text, View, ScrollView, Pressable, TextInput } from 'react-native';
import { Card, Avatar, Button, Chip } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';

/**
 * Recruit Tab — Recruitment Pipeline
 *
 * Stitch source: stitch_minimalist_hrms_design/recruitment_pipeline/code.html
 * Layout:
 *   - ScreenHeader (root variant — opens sidebar)
 *   - Sticky search input + sticky status tabs
 *   - Candidate list (each card has accent stripe, avatar, name, role,
 *     stage pill, applied/exp grid, action row)
 *
 * Components from HeroUI used directly (no wrappers):
 *   - Card / Card.Header / Card.Body / Card.Footer
 *   - Avatar with Avatar.Fallback
 *   - Button (variant="secondary" / "ghost")
 *   - Chip (variant="soft", color="info" / "warning" / "success")
 */

const STAGES = [
  { key: 'screening', label: 'Screening', count: 12, tone: 'info' },
  { key: 'applied', label: 'Applied', count: 45, tone: 'default' },
  { key: 'interviewed', label: 'Interviewed', count: 8, tone: 'info' },
  { key: 'offered', label: 'Offered', count: 3, tone: 'success' },
];

const CANDIDATES = [
  {
    id: 'CAND-001',
    name: 'Elena Rodriguez',
    role: 'Backend Engineer',
    stage: 'R1 TECHNICAL',
    stageTone: 'info',
    accent: 'info',
    appliedAgo: '2d ago',
    experience: '4 Yrs',
    source: { icon: 'material-community:share', label: 'LinkedIn' },
    initials: 'ER',
    avatarColor: '#3B82F6',
  },
  {
    id: 'CAND-002',
    name: 'Marcus Smith',
    role: 'Senior Data Analyst',
    stage: 'HR SCREEN',
    stageTone: 'info',
    accent: 'info',
    appliedAgo: '5d ago',
    experience: '7 Yrs',
    source: { icon: 'material-community:web', label: 'Direct Site' },
    initials: 'MS',
    avatarColor: '#8B5CF6',
  },
  {
    id: 'CAND-003',
    name: 'David Chen',
    role: 'Product Manager',
    stage: 'ON HOLD',
    stageTone: 'warning',
    accent: 'warning',
    appliedAgo: '1w ago',
    experience: '5 Yrs',
    source: { icon: 'material-community:briefcase-outline', label: 'Internal Ref' },
    initials: 'DC',
    avatarColor: '#F59E0B',
    dimmed: true,
  },
  {
    id: 'CAND-004',
    name: 'Priya Patel',
    role: 'UX Designer',
    stage: 'OFFERED',
    stageTone: 'success',
    accent: 'success',
    appliedAgo: '3d ago',
    experience: '6 Yrs',
    source: { icon: 'material-community:share', label: 'LinkedIn' },
    initials: 'PP',
    avatarColor: '#10B981',
  },
];

const ACCENT_COLORS = {
  info: '#3B82F6',
  warning: '#F59E0B',
  success: '#10B981',
  danger: '#EF4444',
  default: '#737686',
};

function StagePill({ label, tone }) {
  const { isDark } = useTheme();
  const toneMap = {
    info: { bg: 'rgba(59,130,246,0.10)', text: '#3B82F6', border: 'rgba(59,130,246,0.20)' },
    success: { bg: 'rgba(16,185,129,0.10)', text: '#10B981', border: 'rgba(16,185,129,0.20)' },
    warning: { bg: 'rgba(245,158,11,0.10)', text: '#F59E0B', border: 'rgba(245,158,11,0.20)' },
    danger: { bg: 'rgba(239,68,68,0.10)', text: '#EF4444', border: 'rgba(239,68,68,0.20)' },
    default: { bg: 'rgba(115,118,134,0.10)', text: '#737686', border: 'rgba(115,118,134,0.20)' },
  };
  const t = toneMap[tone] || toneMap.default;
  const bg = isDark ? t.bg.replace('0.10', '0.18').replace('0.12', '0.20') : t.bg;
  const border = isDark ? t.border.replace('0.20', '0.34') : t.border;

  return (
    <View
      style={{
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: border,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
      }}
    >
      <Text
        style={{
          fontSize: 11,
          lineHeight: 16,
          fontWeight: '700',
          letterSpacing: 0.08,
          color: t.text,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function CandidateCard({ candidate, onPress }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const accentColor = ACCENT_COLORS[candidate.accent] || ACCENT_COLORS.default;

  return (
    <Card
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDark ? 0 : 0.05,
        shadowRadius: 3,
        elevation: 1,
        opacity: candidate.dimmed ? 0.75 : 1,
      }}
    >
      {/* Accent stripe (right edge) */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: 4,
          backgroundColor: accentColor,
        }}
      />

      <Card.Body style={{ padding: 16, gap: 12 }}>
        {/* Top row: avatar + name/role ... stage pill */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
            <Avatar size="md" color="default">
              <Avatar.Image source={undefined} />
              <Avatar.Fallback
                style={{
                  backgroundColor: candidate.avatarColor,
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                  {candidate.initials}
                </Text>
              </Avatar.Fallback>
            </Avatar>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 16,
                  lineHeight: 24,
                  fontWeight: '600',
                  color: colors.textPrimary,
                }}
              >
                {candidate.name}
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}
              >
                {candidate.role}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <Icon icon={candidate.source.icon} size={14} color={colors.outline} />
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
                  {candidate.source.label}
                </Text>
              </View>
            </View>
          </View>
          <StagePill label={candidate.stage} tone={candidate.stageTone} />
        </View>

        {/* Info grid: APPLIED / EXP. */}
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            backgroundColor: colors.surface,
            padding: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.surfaceVariant,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
                marginBottom: 2,
              }}
            >
              APPLIED
            </Text>
            <Text
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: '500',
                letterSpacing: 0.05,
                color: colors.onSurface,
              }}
            >
              {candidate.appliedAgo}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
                marginBottom: 2,
              }}
            >
              EXP.
            </Text>
            <Text
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: '500',
                letterSpacing: 0.05,
                color: colors.onSurface,
              }}
            >
              {candidate.experience}
            </Text>
          </View>
        </View>
      </Card.Body>

      {/* Action row */}
      <Card.Footer
        style={{
          flexDirection: 'row',
          gap: 8,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: colors.surfaceBorder,
          paddingHorizontal: 16,
          paddingBottom: 16,
        }}
      >
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onPress={() => {}}
        >
          <Icon icon="material-community:email-outline" size={16} color={colors.textSecondary} />
          <Button.Label style={{ fontSize: 13, fontWeight: '600', color: colors.textSecondary }}>
            Email
          </Button.Label>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onPress={() => {}}
        >
          <Icon icon="material-community:phone-outline" size={16} color={colors.textSecondary} />
          <Button.Label style={{ fontSize: 13, fontWeight: '600', color: colors.textSecondary }}>
            Call
          </Button.Label>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onPress={() => {}}
          style={{ width: 44, paddingHorizontal: 0 }}
        >
          <Icon icon="material-community:dots-horizontal" size={16} color={colors.primary} />
        </Button>
      </Card.Footer>
    </Card>
  );
}

export default function RecruitScreen() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const [activeStage, setActiveStage] = useState('screening');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return CANDIDATES.filter((c) => {
      if (activeStage === 'screening') return c.stageTone === 'info';
      if (activeStage === 'offered') return c.stageTone === 'success';
      return true;
    }).filter((c) =>
      search.trim() ? c.name.toLowerCase().includes(search.toLowerCase()) : true
    );
  }, [activeStage, search]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="root" />

      {/* Search bar — sticky below header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 8,
          backgroundColor: colors.surface,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: 48,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.surfaceBorder,
            backgroundColor: colors.surfaceContainerLowest,
            paddingHorizontal: 12,
            gap: 8,
          }}
        >
          <Icon icon="material-community:magnify" size={20} color={colors.outline} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search candidates..."
            placeholderTextColor={colors.outlineVariant}
            style={{
              flex: 1,
              fontSize: 14,
              color: colors.onSurface,
              padding: 0,
            }}
          />
        </View>
      </View>

      {/* Status tabs */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.surfaceBorder,
          paddingVertical: 4,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
        >
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.key;
            return (
              <Pressable
                key={stage.key}
                onPress={() => setActiveStage(stage.key)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 8,
                  borderBottomWidth: 2,
                  borderBottomColor: isActive ? colors.primary : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    lineHeight: 24,
                    fontWeight: '600',
                    color: isActive ? colors.primary : colors.onSurfaceVariant,
                  }}
                >
                  {stage.label}
                </Text>
                <View
                  style={{
                    backgroundColor: isActive
                      ? colors.primaryContainer
                      : colors.surfaceContainer,
                    borderRadius: 999,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      lineHeight: 16,
                      fontWeight: '700',
                      letterSpacing: 0.08,
                      color: isActive
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                    }}
                  >
                    {stage.count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Candidate list */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100, gap: 16 }}
      >
        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 48, gap: 12 }}>
            <Icon icon="material-community:account-search-outline" size={48} color={colors.outlineVariant} />
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>No candidates match your filter.</Text>
          </View>
        ) : (
          filtered.map((c) => <CandidateCard key={c.id} candidate={c} />)
        )}
      </ScrollView>
    </View>
  );
}
