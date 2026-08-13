/**
 * DetachedBottomSheet
 * -------------------
 * A drop-in replacement for HeroUI's `BottomSheet` used in `detached` mode,
 * backed by **Expo UI's** `@expo/ui/community/bottom-sheet` (native modal
 * sheet on iOS / Android, vaul drawer on web).
 *
 * Why this exists
 * ---------------
 * Expo UI's BottomSheet is a *modal* native sheet. Unlike `@gorhom/bottom-sheet`
 * (which HeroUI wraps), it does NOT support the `detached` prop — native
 * sheets always anchor to the bottom of the safe area. To reproduce HeroUI's
 * detached look we:
 *
 *   1. Make the native sheet background **transparent** via
 *      `backgroundStyle={{ backgroundColor: 'transparent' }}`. On iOS this
 *      calls `.presentationBackground(.clear)`, on Android the
 *      `containerColor` becomes transparent. This hides the system sheet
 *      chrome so the inner card can define the visible surface.
 *   2. Hide the native drag indicator via `handleComponent={null}`.
 *   3. Use dynamic sizing (no `snapPoints`) so the sheet fits its content —
 *      matching `enableDynamicSizing` default behavior.
 *   4. Render a **fully-themed inner card** inside `BottomSheetView` that
 *      replicates HeroUI's surface styles (we use the `--color-surface`
 *      token, NOT `--color-overlay` — the surface token is the correct
 *      one for a solid sheet surface in HeroUI's design system):
 *        - `backgroundColor`: theme-compatible surface color
 *          (`#ffffff` light / `#18181b` dark — the actual hex values of
 *          HeroUI's `--color-surface` token:
 *            light: `var(--white)` = `#ffffff`
 *            dark:  `oklch(0.2103 0.0059 285.89)` ≈ `#18181b` (RGB 24,24,27)
 *          ). We resolve via `useTheme().isDark` instead of
 *          `useThemeColor('surface')` because the latter returns raw CSS
 *          color strings (e.g. `oklch(0.2103 0.0059 285.89)`) which React
 *          Native cannot parse into a `backgroundColor` — that was the
 *          previous bug that made the card render transparent.
 *        - `borderRadius: 32` (= `var(--radius-4xl)`) on all four corners,
 *          since the sheet is no longer anchored to the screen bottom.
 *        - `box-shadow: var(--shadow-overlay)` (light: subtle drop shadow,
 *          dark: 1px inner white ring) — driven by `isDark`.
 *        - Horizontal margin `mx-4` (16px).
 *        - Bottom margin = `bottomInset` (lifts the card above the screen
 *          bottom, matching gorhom's `bottomInset` semantics).
 *   5. Apply HeroUI's default content-container padding
 *      (`padding: calc(var(--spacing) * 5)` = 20px) and the
 *      `contentContainerClassName="pb-4 pt-0"` overrides used everywhere
 *      detached sheets appear in this app (16px bottom + 12px safe-area
 *      bottom from `pb-safe-offset-3` → 28px effective bottom padding,
 *      0px top padding).
 *
 * Theme compatibility
 * -------------------
 * The visible sheet surface color comes from `useTheme()` (our app's
 * ThemeProvider at `@/lib/theme-context`), which stays in sync with
 * uniwind's theme via `Uniwind.setTheme()` whenever the user toggles
 * light/dark. The values (`#ffffff` / `#18181b`) are the converted hex
 * values of HeroUI's `--color-surface` token — the same surface values
 * used by `OtpBottomSheet`, so the detached sheet and the OTP sheet
 * always show the same surface color in any theme.
 *
 * Props
 * -----
 * - `isOpen`           — controlled open state
 * - `onOpenChange`     — callback when the user dismisses (swipe-down /
 *   backdrop tap / Android back)
 * - `bottomInset`      — optional override; defaults to
 *   `max(safeArea.bottom, 34) + 12`, the same formula used by the login
 *   screen. The `+12` mirrors HeroUI's `pb-safe-offset-3` extra.
 * - `contentContainerClassName` — pass-through className for the inner
 *   content wrapper (defaults to `"pb-4 pt-0"` to match HeroUI's detached
 *   pattern; override if you need different inner padding).
 * - `style`            — pass-through style for the inner content wrapper.
 * - `children`         — sheet body
 *
 * Usage
 * -----
 * ```tsx
 * <DetachedBottomSheet
 *   isOpen={isOpen}
 *   onOpenChange={setIsOpen}
 * >
 *   <Text>Card content — theme-aware</Text>
 * </DetachedBottomSheet>
 * ```
 */

import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useTheme } from '@/lib/theme-context';

/** Android navigation-bar height fallback when safe-area inset is 0. */
const MIN_BOTTOM_INSET = 34;

/**
 * Extra gap above the safe-area bottom — mirrors HeroUI's
 * `pb-safe-offset-3` (3 * 4px = 12px) so the card visually floats
 * above the home indicator / nav bar instead of touching it.
 */
const DETACHED_BOTTOM_GAP = 12;

/** `var(--radius-4xl)` = calc(var(--radius) * 4) = 4 * 8px = 32px. */
const RADIUS_4XL = 32;

/** `mx-4` = 4 * 4px = 16px horizontal margin. */
const HORIZONTAL_MARGIN = 16;

/**
 * HeroUI's default content-container padding: `calc(var(--spacing) * 5)`.
 * With the default `--spacing: 4px`, that's 20px on every side.
 */
const CONTENT_PADDING = 20;

/**
 * HeroUI's `contentContainerClassName="pb-4 pt-0"` overrides:
 *   padding-top: 0
 *   padding-bottom: 16  (pb-4 = 4 * 4px)
 * `pb-safe-offset-3` adds another 12px of safe-area bottom padding on top,
 * for an effective 28px bottom padding.
 */
const CONTENT_PADDING_TOP_OVERRIDE = 0;
const CONTENT_PADDING_BOTTOM_OVERRIDE = 16;
const CONTENT_PADDING_BOTTOM_SAFE_AREA = 12;

/**
 * Theme-compatible surface colors for the detached card.
 *
 * These mirror HeroUI's `--color-surface` token (from
 * `node_modules/heroui-native/.../variables.css`):
 *   - light: `--surface: var(--white)` = `#ffffff`
 *   - dark:  `--surface: oklch(0.2103 0.0059 285.89)` ≈ `#18181b`
 *            (RGB 24, 24, 27 — accurately converted from OKLCH).
 *
 * We use hex strings instead of `useThemeColor('surface')` because RN's
 * `backgroundColor` does not parse `oklch(...)` color strings — that was
 * the bug that made the previous detached sheet render transparent in
 * dark mode.
 */
const SURFACE_LIGHT = '#ffffff';
const SURFACE_DARK = '#18181b';

export interface DetachedBottomSheetProps {
  /** Controlled open state. */
  isOpen: boolean;
  /** Called with `false` when the sheet is dismissed by the user. */
  onOpenChange: (open: boolean) => void;
  /**
   * Optional override for the bottom gap (distance from the card's bottom
   * edge to the screen bottom). Defaults to the same frozen-inset formula
   * used elsewhere in the app: `max(safeArea.bottom, 34) + 12`.
   */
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
              marginBottom: resolvedBottomInset,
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
