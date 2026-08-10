import React from 'react';
import { StyleSheet, View } from 'react-native';
import { cn, GlassView } from 'heroui-native';

/**
 * FrostedCard — thin shared utility that produces the HeroUI paywall-style
 * frosted-glass container. Wraps HeroUI's own GlassView component (which
 * handles iOS BlurView + Android fallback automatically) and adds a hairline
 * light-catching border, exactly like the HeroUI paywall showcase does.
 *
 * Screens put HeroUI components (Input, Button, Switch, Chip, etc.) inside
 * directly — this is a thin style utility, NOT a consolidation layer.
 *
 * STYLING CONTRACT
 * ────────────────
 * This component does NOT declare a `StyleSheet.create` block. All visual
 * styling is expressed either via Tailwind className strings (preferred) or
 * via inline style objects passed by the caller. The two presentation
 * concerns it owns are:
 *
 *   1. The outer shell — rounded corners + overflow:hidden so the GlassView
 *      and the hairline border stay clipped to the rounded shape. Default
 *      radius is 24px (Tailwind `rounded-3xl`).
 *
 *   2. The hairline border — a 1px `rgba(255,255,255,0.12)` outline laid
 *      over the top edge of the glass to catch light (the same treatment
 *      the HeroUI paywall showcase uses). Its `borderRadius` is mirrored
 *      from the shell so it always hugs the same shape.
 *
 * RADIUS OVERRIDE
 *   If you change the shell's radius via `className` (e.g. `rounded-2xl`
 *   = 16px), you MUST also pass `style={{ borderRadius: <same N> }}` so
 *   the border overlay's radius stays in sync. The default 24px matches
 *   `rounded-3xl`, which is the radius every callsite in this app uses —
 *   so by default you don't need to do anything.
 *
 * USAGE
 * ─────
 *   // default — 24px radius, hairline border visible
 *   <FrostedCard className="p-5">
 *     ...children
 *   </FrostedCard>
 *
 *   // custom radius + no border (radius synced via style)
 *   <FrostedCard
 *     className="p-6 rounded-2xl"
 *     style={{ borderRadius: 16 }}
 *     showBorder={false}
 *   >
 *     ...children
 *   </FrostedCard>
 *
 *   // legacy style prop still supported (backwards compat)
 *   <FrostedCard style={{ padding: 20, borderRadius: 24 }}>
 *     ...children
 *   </FrostedCard>
 *
 * NOTE: `StyleSheet.absoluteFill` below is a built-in RN constant
 * (`{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }`),
 * NOT a stylesheet definition. It is the idiomatic way to fill a parent
 * and is intentionally kept.
 */
export function FrostedCard({
  children,
  className,
  style,
  intensity = 80,
  tint = 'systemThinMaterialDark',
  showBorder = true,
}) {
  // Resolve the effective borderRadius from either the caller's inline
  // `style` or default to 24 (Tailwind `rounded-3xl`). We use this both
  // for the shell (so GlassView fills the same shape) and for the border
  // overlay (so the hairline hugs the same curve).
  const borderRadius = style?.borderRadius ?? 24;

  return (
    <View
      className={cn('overflow-hidden rounded-3xl', className)}
      style={style}
    >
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
            {
              borderColor: 'rgba(255,255,255,0.12)',
              borderWidth: 1,
              borderRadius,
            },
          ]}
          pointerEvents="none"
        />
      )}
      {children}
    </View>
  );
}
