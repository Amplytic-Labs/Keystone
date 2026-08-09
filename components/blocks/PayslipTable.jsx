import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from 'react-native';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';

/**
 * PayslipTable — Simple table for recent payslips.
 *
 * From stitch code:
 *   bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden
 *   Header: bg-surface-container-low, uppercase 11px labels
 *   Rows: divide-y divide-outline-variant, with Month+Ref, Status badge (pill), Amount, Download button
 *
 * Props:
 *   data         — array of { month, ref, status, amount }
 *   onDownload   — callback(item)
 *   className    — extra classes
 */
export function PayslipTable({
  data = [],
  onDownload,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn(
        'bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <View
        className="flex-row border-b border-outline-variant py-4 px-6"
        style={{ backgroundColor: colors.surfaceContainerLow }}
      >
        <View className="flex-1">
          <Text
            className="font-bold uppercase"
            style={{ fontSize: 11, letterSpacing: 0.08, color: colors.onSurfaceVariant }}
          >
            Month
          </Text>
        </View>
        <View style={{ width: 100 }}>
          <Text
            className="font-bold uppercase"
            style={{ fontSize: 11, letterSpacing: 0.08, color: colors.onSurfaceVariant }}
          >
            Status
          </Text>
        </View>
        <View className="flex-1 items-end">
          <Text
            className="font-bold uppercase"
            style={{ fontSize: 11, letterSpacing: 0.08, color: colors.onSurfaceVariant }}
          >
            Amount
          </Text>
        </View>
        <View style={{ width: 48 }} />
      </View>

      {/* Rows */}
      {data.map((item, index) => (
        <View
          key={item.ref || index}
          className="flex-row items-center px-6 py-5 border-b border-outline-variant"
        >
          {/* Month + Ref */}
          <View className="flex-1">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              {item.month}
            </Text>
            <Text
              style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
            >
              Ref: {item.ref}
            </Text>
          </View>

          {/* Status Badge */}
          <View style={{ width: 100 }}>
            <View
              className="px-2.5 py-1 rounded-full self-start"
              style={{ backgroundColor: colors.primaryFixed }}
            >
              <Text
                className="font-bold uppercase"
                style={{
                  fontSize: 10,
                  letterSpacing: 0.08,
                  color: colors.onPrimaryFixed,
                }}
              >
                {item.status}
              </Text>
            </View>
          </View>

          {/* Amount */}
          <View className="flex-1 items-end">
            <Text
              className="font-medium"
              style={{
                fontSize: 14,
                letterSpacing: 0.05,
                color: colors.onSurface,
              }}
            >
              {item.amount}
            </Text>
          </View>

          {/* Download */}
          <View style={{ width: 48 }} className="items-center justify-center">
            <Pressable
              onPress={() => onDownload?.(item)}
              className="p-1.5 rounded-full active:opacity-70"
              hitSlop={8}
            >
              <Icon icon="material-community:download" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}
