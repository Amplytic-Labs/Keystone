import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Users } from 'lucide-react-native';

/**
 * Recruit Tab — Placeholder screen.
 * Will be implemented in a future iteration.
 */
export default function RecruitScreen() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className="flex-1 items-center justify-center gap-4"
      style={{ backgroundColor: colors.background }}
    >
      <Users size={48} color={colors.onSurfaceVariant} />
      <Text
        className="font-semibold"
        style={{ fontSize: 20, color: colors.onSurfaceVariant }}
      >
        Recruit
      </Text>
      <Text
        style={{ fontSize: 14, color: colors.onSurfaceVariant, opacity: 0.7 }}
      >
        Coming soon
      </Text>
    </View>
  );
}
