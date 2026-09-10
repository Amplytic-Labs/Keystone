import React, { useEffect, useRef } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useTheme } from '@/lib/theme-context';

const MIN_BOTTOM_INSET = 0;
const DETACHED_BOTTOM_GAP = 12;
const RADIUS_4XL = 32;
const HORIZONTAL_MARGIN = 16;
const CONTENT_PADDING = 20;
const CONTENT_PADDING_TOP_OVERRIDE = 12;
const CONTENT_PADDING_BOTTOM_OVERRIDE = 10;
const CONTENT_PADDING_BOTTOM_SAFE_AREA = 12;
const SURFACE_LIGHT = '#ffffff';
const SURFACE_DARK = '#18181b';
const HANDLE_WIDTH = 36;
const HANDLE_HEIGHT = 4;
const HANDLE_COLOR_LIGHT = '#D1D1CB';
const HANDLE_COLOR_DARK = '#3A3A36';

export interface DetachedSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

function useDetachedCardShadow(isDark: boolean): ViewStyle {
  if (!isDark) {
    return {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.05,
      shadowRadius: 28,
      elevation: 8,
    };
  }
  return {
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 0,
  };
}

export function DetachedSheet({
  isOpen,
  onOpenChange,
  bottomInset,
  style,
  children,
}: DetachedSheetProps) {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  const frozenBottomInsetRef = useRef<number | null>(null);
  useEffect(() => {
    if (frozenBottomInsetRef.current === null && insets.bottom > 0) {
      frozenBottomInsetRef.current = insets.bottom;
    }
  }, [insets.bottom]);
  const rawBottomInset = frozenBottomInsetRef.current ?? insets.bottom;
  const resolvedBottomInset =
    bottomInset ?? Math.max(rawBottomInset, MIN_BOTTOM_INSET) + DETACHED_BOTTOM_GAP;

  const surfaceColor = isDark ? SURFACE_DARK : SURFACE_LIGHT;
  const handleColor = isDark ? HANDLE_COLOR_DARK : HANDLE_COLOR_LIGHT;
  const shadowStyle = useDetachedCardShadow(isDark);

  const contentStyle: ViewStyle = {
    paddingTop: CONTENT_PADDING_TOP_OVERRIDE,
    paddingHorizontal: CONTENT_PADDING,
    paddingBottom: CONTENT_PADDING_BOTTOM_OVERRIDE + CONTENT_PADDING_BOTTOM_SAFE_AREA,
  };

  return (
    <BottomSheet
      index={isOpen ? 0 : -1}
      onChange={(index) => { if (index === -1) onOpenChange(false); }}
      enableDynamicSizing
      enablePanDownToClose
      handleComponent={null}
      backgroundStyle={{ backgroundColor: 'transparent' }}
    >
      <BottomSheetView style={{ flex: 1 }}>
        <View
          style={[
            {
              overflow: 'hidden',
              borderCurve: 'continuous',
              backgroundColor: surfaceColor,
              marginBottom: resolvedBottomInset - 40,
              marginHorizontal: HORIZONTAL_MARGIN,
              borderRadius: RADIUS_4XL,
            },
            shadowStyle,
          ]}
        >
          <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}>
            <View style={{ width: HANDLE_WIDTH, height: HANDLE_HEIGHT, borderRadius: HANDLE_HEIGHT / 2, backgroundColor: handleColor }} />
          </View>
          <View style={[contentStyle, style]}>
            {children}
          </View>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

export default DetachedSheet;
