import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useTheme } from '@/lib/theme-context';

const MIN_BOTTOM_INSET = 0;

const DETACHED_BOTTOM_GAP = 12;

const RADIUS_4XL = 32;

const HORIZONTAL_MARGIN = 16;

const CONTENT_PADDING = 20;

const CONTENT_PADDING_TOP_OVERRIDE = 20;
const CONTENT_PADDING_BOTTOM_OVERRIDE = 10;
const CONTENT_PADDING_BOTTOM_SAFE_AREA = 12;

const SURFACE_LIGHT = '#ffffff';
const SURFACE_DARK = '#18181b';

export interface DetachedBottomSheetProps {
  /** Controlled open state. */
  isOpen: boolean;
  /** Called with `false` when the sheet is dismissed by the user. */
  onOpenChange: (open: boolean) => void;
  bottomInset?: number;
  /**
   * className for the inner content wrapper. Defaults to `"pb-4 pt-0"` to
   * match the HeroUI detached pattern used across the app.
   */
  contentContainerClassName?: string;
  /** Optional inline style override for the inner content wrapper. */
  style?: StyleProp<ViewStyle>;
  /** Sheet body. */
  children: React.ReactNode;
}

/**
 * Reproduces HeroUI's `--shadow-overlay` token using React Native shadow
 * props, driven by the app's current theme (light/dark).
 *
 * Light mode uses the layered drop shadow from `variables.css`:
 *
 *   0 2px 8px 0 rgba(0, 0, 0, 0.02),
 *   0 -6px 12px 0 rgba(0, 0, 0, 0.01),
 *   0 14px 28px 0 rgba(0, 0, 0, 0.03)
 *
 * The middle (negative-Y) layer is collapsed into the others since RN
 * doesn't render shadows above the view. We approximate with the strongest
 * layer (`0 14px 28px 0 rgba(0,0,0,0.03)`) plus a hairline outline.
 *
 * Dark mode uses the inset 1px white ring from `variables.css`:
 *   0 0 1px 0 rgba(255, 255, 255, 0.2) inset
 * We emulate this with a hairline `shadowColor: '#fff'` and very low
 * opacity, plus `elevation: 0` to suppress Android's default ambient
 * shadow (which looks wrong on dark surfaces).
 */
function useDetachedCardShadow(isDark: boolean): ViewStyle {
  if (!isDark) {
    return {
      shadowColor: '#000',
      // Combine the two positive-Y layers from --overlay-shadow:
      //   0 2px 8px 0 rgba(0,0,0,0.02)  +  0 14px 28px 0 rgba(0,0,0,0.03)
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.05,
      shadowRadius: 28,
      elevation: 8,
    };
  }

  // Dark mode: hairline inner white ring (approximated as an outer glow).
  return {
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 0,
  };
}

export function DetachedBottomSheet({
  isOpen,
  onOpenChange,
  bottomInset,
  contentContainerClassName = 'pb-4 pt-0',
  style,
  children,
}: DetachedBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  // ── Frozen bottom inset ─────────────────────────────────────────────
  // Same pattern as LoginScreen: capture the first non-zero bottom inset
  // so the sheet doesn't jump when the keyboard shows/hides or when the
  // safe-area value momentarily reports 0 (e.g. during a layout pass on
  // Android). Falls back to the live value if we never see a non-zero one.
  const frozenBottomInsetRef = useRef<number | null>(null);
  useEffect(() => {
    if (frozenBottomInsetRef.current === null && insets.bottom > 0) {
      frozenBottomInsetRef.current = insets.bottom;
    }
  }, [insets.bottom]);
  const rawBottomInset = frozenBottomInsetRef.current ?? insets.bottom;
  const resolvedBottomInset =
    bottomInset ??
    Math.max(rawBottomInset, MIN_BOTTOM_INSET) + DETACHED_BOTTOM_GAP;

  // ── Theme-aware card styling ────────────────────────────────────────
  // Resolve the surface color directly from the theme context — NOT from
  // `useThemeColor('surface')`, which returns raw `oklch(...)` strings in
  // dark mode that RN's `backgroundColor` cannot parse (causing the card
  // to silently render transparent). Same hex values as `OtpBottomSheet`.
  const surfaceColor = isDark ? SURFACE_DARK : SURFACE_LIGHT;
  const shadowStyle = useDetachedCardShadow(isDark);

  // HeroUI's `bottom-sheet__content-container` defaults to
  // `padding: calc(var(--spacing) * 5)` (= 20px) + `pb-safe-offset-3`
  // (= 12px extra bottom). The user's `contentContainerClassName="pb-4 pt-0"`
  // overrides top to 0 and bottom to 16, leaving 12px of safe-area bottom
  // intact → 28px effective bottom padding.
  const contentStyle: ViewStyle = {
    paddingTop: CONTENT_PADDING_TOP_OVERRIDE,
    paddingHorizontal: CONTENT_PADDING,
    paddingBottom:
      CONTENT_PADDING_BOTTOM_OVERRIDE + CONTENT_PADDING_BOTTOM_SAFE_AREA,
  };

  return (
    <BottomSheet
      // Expo UI uses `index` for open state (−1 = closed). We keep the
      // controlled-open API from HeroUI (`isOpen`/`onOpenChange`) for a
      // painless drop-in swap.
      index={isOpen ? 0 : -1}
      onChange={(index) => {
        if (index === -1) onOpenChange(false);
      }}
      // No `snapPoints` → Expo UI defaults to `enableDynamicSizing: true`,
      // which makes the sheet fit its content (matches HeroUI's default
      // `enableDynamicSizing` behavior for detached sheets).
      enableDynamicSizing
      enablePanDownToClose
      // Hide the native drag indicator — the HeroUI detached pattern uses
      // `handleIndicatorClassName="h-0"` to hide it, and the visual handle
      // is replaced by the rounded card itself.
      handleComponent={null}
      // Make the native sheet's own background transparent so the inner
      // card can define the visible surface (with horizontal margins,
      // bottom gap, and rounded corners on all four sides — i.e. the
      // "detached" look). On iOS this applies
      // `.presentationBackground(.clear)`; on Android the containerColor
      // becomes transparent. The inner View below supplies the actual
      // theme-colored surface.
      backgroundStyle={{ backgroundColor: 'transparent' }}
    >
      <BottomSheetView style={{ flex: 1 }}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: surfaceColor,
              marginBottom: resolvedBottomInset-40,
              marginHorizontal: HORIZONTAL_MARGIN,
              borderRadius: RADIUS_4XL,
            },
            shadowStyle,
          ]}
        >
          {/*
            Inner content wrapper — applies HeroUI's
            `bottom-sheet__content-container` padding + the
            `contentContainerClassName="pb-4 pt-0"` overrides.

            `contentContainerClassName` is preserved as a prop for API
            compatibility, but we apply the actual padding via inline style
            so it works regardless of whether uniwind has parsed the
            className at this point in the render tree.
          */}
          <View
            className={contentContainerClassName}
            style={[contentStyle, style]}
          >
            {children}
          </View>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
});

export default DetachedBottomSheet;
