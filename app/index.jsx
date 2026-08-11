import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View,TouchableOpacity } from 'react-native';
// NOTE on `StyleSheet`: we keep the import ONLY for the built-in
// `StyleSheet.absoluteFill` constant (the idiomatic RN way to fill a
// parent with an absolutely-positioned child). We do NOT declare a
// `StyleSheet.create({...})` block anywhere in this file — every
// other style is expressed via Tailwind className strings or inline
// style objects. This keeps styling co-located with the JSX that
// uses it, which is easier to maintain and audit.
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { withUniwind } from 'uniwind';
import Feather from '@react-native-vector-icons/feather';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';
// SVG logo — imported directly as a React component via
// `react-native-svg-transformer` (see metro.config.js). Scales crisply
// at any size, unlike a PNG/raster.
import LogoMark from '@/assets/Unifera.svg';

/**
 * Root index — UI LAUNCHER (UI-only build).
 * ─────────────────────────────────────────────────────────────────────────
 * This is not a real entry router. We are building UI only, so this screen
 * acts as a table of contents: two big push buttons that route into the
 * two halves of the app —
 *
 *   1. Auth screens  → /(auth)/login  (login + register, premium paywall look)
 *   2. Tab screens   → /(tabs)         (dashboard, leave, recruit, profile)
 *
 * The theme changer lives in the Sidebar (visible on tab screens) — see
 * `components/ThemeToggle.jsx` wired into `components/blocks/Sidebar.jsx`.
 *
 * Visual language:
 *   • Theme-aware background (PrecisionLight / PrecisionDark).
 *   • GREEN brand gradient on the logo mark + the two action cards' icon
 *     tiles, so the brand color stays consistent with the auth screens
 *     (BRAND_GRADIENT = ['#10b981', '#047857']).
 *   • Cards use theme surface tokens (surfaceContainerLowest) + border
 *     (surfaceBorder) so they read as the same material system as the
 *     dashboard's StatCard / QuickActionButton tiles.
 *   • Entrance is FadeIn only — no slide, no spring (matches the auth
 *     screens' animation discipline).
 */
const StyledFeather = withUniwind(Feather);

const BRAND_GRADIENT = ['#10b981', '#047857'];

const LAUNCH_CARDS = [
  {
    key: 'auth',
    title: 'Auth screens',
    subtitle: 'Premium paywall-style login & register flow',
    featherIcon: 'lock',
    materialIcon: 'material-community:shield-key-outline',
    route: '/(auth)/login',
  },
  {
    key: 'tabs',
    title: 'Tab screens',
    subtitle: 'Dashboard, leave, recruit & profile',
    featherIcon: 'layout',
    materialIcon: 'material-community:view-dashboard-outline',
    route: '/(tabs)',
  },
];

export default function IndexLauncher() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-[22px] flex-grow"
        contentContainerStyle={{
          paddingTop: insets.top + 32,
          paddingBottom: insets.bottom + 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Brand mark + headline ───────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700)} className="items-center mb-3">
          {/* Logo mark — 56×56 SVG. Larger than the auth screens' 36×36 mark
              because this is the launcher screen's hero brand mark. The SVG
              already encodes the indigo tile + white "U" monogram + dot +
              stem — replaces the previous gradient-tile + feather-shield
              construction. */}
          <LogoMark width={56} height={56} />
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(700).delay(120)}
          className="items-center mb-10 gap-2"
        >
          <Text
            style={{
              fontSize: 26,
              lineHeight: 32,
              fontWeight: '800',
              letterSpacing: -0.5,
              color: colors.textPrimary,
            }}
          >
            UniferaHR
          </Text>
          <Text
            style={{
              fontSize: 14,
              lineHeight: 20,
              color: colors.textSecondary,
              textAlign: 'center',
              maxWidth: 320,
            }}
          >
            UI preview build — pick a section below to explore the screens.
          </Text>
        </Animated.View>

        {/* ── Two launcher cards ──────────────────────────────────────────── */}
        <View style={{ gap: 14 }}>
          {LAUNCH_CARDS.map((card, index) => (
            <Animated.View
              key={card.key}
              entering={FadeInUp.duration(600).delay(250 + index * 120)}
            >
              <Pressable
                onPress={() => router.push(card.route)}
                style={({ pressed }) => [
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    padding: 16,
                    borderRadius: 18,
                    borderWidth: 1,
                    // subtle elevation to feel tappable
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.04,
                    shadowRadius: 2,
                    elevation: 1,
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.surfaceBorder,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                {/* Icon tile with green brand gradient — keeps the GREEN
                    brand visible on this launcher screen too, since the
                    PrecisionLight primary is blue and we must not regress
                    on the client-mandated GREEN brand. */}
                <View className="w-12 h-12 rounded-xl items-center justify-center overflow-hidden">
                  <LinearGradient
                    colors={BRAND_GRADIENT}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Icon
                    icon={card.materialIcon}
                    size={24}
                    color="#ffffff"
                  />
                </View>

                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={{
                      fontSize: 17,
                      lineHeight: 22,
                      fontWeight: '700',
                      color: colors.textPrimary,
                      letterSpacing: -0.2,
                    }}
                  >
                    {card.title}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      lineHeight: 18,
                      color: colors.textSecondary,
                    }}
                  >
                    {card.subtitle}
                  </Text>
                </View>

                {/* Chevron — uses the brand green so the action affordance
                    reads as "branded CTA" rather than a neutral arrow. */}
                <View
                  className="w-8 h-8 rounded-full items-center justify-center overflow-hidden"
                  style={{ backgroundColor: '#10b981' }}
                >
                  <StyledFeather
                    name="arrow-right"
                    size={18}
                    className="text-white"
                  />
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>
        <TouchableOpacity
        onPress={() => router.push('/calendar-showcase')}
        >
          <Text>
            calendar showcase
          </Text>
        </TouchableOpacity>

        {/* ── Hint footer ────────────────────────────────────────────────── */}
        <Animated.View entering={FadeIn.duration(700).delay(700)} style={{ marginTop: 28 }}>
          <Text
            style={{
              fontSize: 12,
              lineHeight: 16,
              color: colors.textSecondary,
              textAlign: 'center',
              opacity: 0.7,
            }}
          >
            Tip: open the Tab screens, then tap the menu icon to access the
            theme toggle.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
