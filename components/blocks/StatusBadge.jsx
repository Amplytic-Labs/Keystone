/**
 * StatusBadge — Themed status pill badge with optional icon
 *
 * Renders a compact pill-shaped badge with an optional icon + text,
 * using inline emerald token colors for proper contrast.
 *
 * This replaces the hand-built View+Text badge pattern found across
 * multiple screens (leave, assets, appraisal, payroll, etc.)
 *
 * Usage:
 *   <StatusBadge
 *     label="Approved"
 *     icon="material-community:check-circle-outline"
 *     bgColor={colors.primaryContainer}
 *     textColor={colors.onPrimaryContainer}
 *   />
 *
 * Or with a status map:
 *   <StatusBadge status="Approved" statusMap={STATUS_MAP} />
 */

import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';

/**
 * Pre-built status configurations for common HRMS statuses.
 * Each entry maps a status string to icon, bgColor, and textColor.
 * 
 * Must be initialized with the current theme's color tokens:
 *   const statusMap = getStatusMap(colors);
 */
export function getStatusMap(colors) {
  return {
    Approved: {
      icon: 'material-community:check-circle-outline',
      bgColor: colors.primaryContainer,
      textColor: colors.onPrimaryContainer,
    },
    Pending: {
      icon: 'material-community:clock-outline',
      bgColor: colors.tertiaryContainer,
      textColor: colors.onTertiaryContainer,
    },
    Disbursed: {
      icon: 'material-community:check-circle-outline',
      bgColor: colors.primaryContainer,
      textColor: colors.onPrimaryContainer,
    },
    Processing: {
      icon: 'material-community:clock-outline',
      bgColor: colors.tertiaryContainer,
      textColor: colors.onTertiaryContainer,
    },
    Active: {
      icon: 'material-community:check-circle-outline',
      bgColor: colors.primaryContainer,
      textColor: colors.onPrimaryContainer,
    },
    Returned: {
      icon: 'material-community:keyboard-return',
      bgColor: colors.secondaryContainer,
      textColor: colors.onSecondaryContainer,
    },
    Completed: {
      icon: 'material-community:check-circle-outline',
      bgColor: colors.primaryContainer,
      textColor: colors.onPrimaryContainer,
    },
    'In Progress': {
      icon: 'material-community:progress-clock',
      bgColor: colors.tertiaryContainer,
      textColor: colors.onTertiaryContainer,
    },
    Overdue: {
      icon: 'material-community:alert-circle-outline',
      bgColor: colors.errorContainer,
      textColor: colors.onErrorContainer,
    },
    Rejected: {
      icon: 'material-community:close-circle-outline',
      bgColor: colors.errorContainer,
      textColor: colors.onErrorContainer,
    },
    Draft: {
      icon: 'material-community:pencil-outline',
      bgColor: colors.surfaceContainerHigh,
      textColor: colors.onSurface,
    },
  };
}

function StatusBadge({
  label,
  icon,
  bgColor,
  textColor,
  status,
  statusMap,
  size = 'sm',
  ...rest
}) {
  // Resolve from statusMap if provided
  let resolvedIcon = icon;
  let resolvedBg = bgColor;
  let resolvedText = textColor;
  let resolvedLabel = label;

  if (status && statusMap && statusMap[status]) {
    const config = statusMap[status];
    resolvedIcon = config.icon;
    resolvedBg = config.bgColor;
    resolvedText = config.textColor;
    resolvedLabel = resolvedLabel || status;
  }

  const iconSize = size === 'sm' ? 14 : 18;
  const fontSize = size === 'sm' ? 11 : 13;
  const lineHeight = size === 'sm' ? 14 : 18;
  const px = size === 'sm' ? 8 : 12;
  const py = size === 'sm' ? 2 : 4;

  return (
    <View
      className="flex-row items-center gap-1 rounded-full"
      style={{
        backgroundColor: resolvedBg,
        paddingLeft: px,
        paddingRight: px,
        paddingTop: py,
        paddingBottom: py,
      }}
      {...rest}
    >
      {resolvedIcon && (
        <Icon icon={resolvedIcon} size={iconSize} color={resolvedText} />
      )}
      <Text
        className="font-semibold"
        style={{ fontSize, lineHeight, color: resolvedText }}
      >
        {resolvedLabel}
      </Text>
    </View>
  );
}

export { StatusBadge };
