import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';

/**
 * PayslipTable — Simple table for recent payslips, built on HeroUI Card.
 *
 * Props:
 *   data       — array of { month, ref, status, amount }
 *   onDownload — callback(item)
 */
export function PayslipTable({ data = [], onDownload }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <Card
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          borderBottomWidth: 1,
          borderBottomColor: colors.outlineVariant,
          paddingVertical: 16,
          paddingHorizontal: 24,
          backgroundColor: colors.surfaceContainerLow,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.08,
              color: colors.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            Month
          </Text>
        </View>
        <View style={{ width: 100 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.08,
              color: colors.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            Status
          </Text>
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.08,
              color: colors.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            Amount
          </Text>
        </View>
        <View style={{ width: 48 }} />
      </View>

      {data.map((item, index) => (
        <View
          key={item.ref || index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 20,
            borderBottomWidth: index < data.length - 1 ? 1 : 0,
            borderBottomColor: colors.outlineVariant,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              {item.month}
            </Text>
            <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
              Ref: {item.ref}
            </Text>
          </View>

          <View style={{ width: 100 }}>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                alignSelf: 'flex-start',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  letterSpacing: 0.08,
                  color: colors.statusSuccess,
                  textTransform: 'uppercase',
                }}
              >
                {item.status}
              </Text>
            </View>
          </View>

          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '500',
                letterSpacing: 0.05,
                color: colors.textPrimary,
              }}
            >
              {item.amount}
            </Text>
          </View>

          <View style={{ width: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Pressable
              onPress={() => onDownload?.(item)}
              hitSlop={8}
              style={({ pressed }) => ({ padding: 6, borderRadius: 999, opacity: pressed ? 0.7 : 1 })}
            >
              <Icon icon="material-community:download" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>
      ))}
    </Card>
  );
}
