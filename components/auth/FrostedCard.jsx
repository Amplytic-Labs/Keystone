import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GlassView } from 'heroui-native';

/**
 * FrostedCard — thin shared utility that produces the HeroUI paywall-style
 * frosted-glass container. Wraps HeroUI's own GlassView component (which
 * handles iOS BlurView + Android fallback automatically) and adds a hairline
 * light-catching border, exactly like the HeroUI paywall showcase does.
 *
 * Screens put HeroUI components (Input, Button, Switch, Chip, etc.) inside
 * directly — this is a thin style utility, NOT a consolidation layer.
 */
export function FrostedCard({
  children,
  style,
  intensity = 80,
  tint = 'systemThinMaterialDark',
  showBorder = true,
}) {
  return (
    <View style={[styles.shell, style]}>
      <GlassView
        intensity={intensity}
        tint={tint}
        style={StyleSheet.absoluteFill}
        fallbackColor="surface"
      />
      {showBorder && (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.border,
            { borderRadius: style?.borderRadius ?? 24 },
          ]}
          pointerEvents="none"
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  border: {
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
  },
});
