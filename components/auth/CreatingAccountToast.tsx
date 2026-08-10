import React, { useEffect } from 'react';
import { View } from 'react-native';
import { LinearTransition } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';
import Feather from '@react-native-vector-icons/feather';
import {
  cn,
  Spinner,
  Toast,
  useThemeColor,
  type ToastComponentProps,
} from 'heroui-native';

/**
 * CreatingAccountToast — copied + adapted from HeroUI's example
 * `loading-toast.tsx` (in heroui-native/example/src/components/toast/).
 *
 * Differences from upstream:
 *   • Loading label is "Creating Account" (upstream: "Loading...")
 *   • Success label is "OTP send" (upstream: "Loaded successfully")
 *   • Does NOT use the upstream `useSharedState` cross-component hook —
 *     instead the parent passes `isLoading` as a prop. This is simpler
 *     and removes the dependency on the example app's `use-shared-state`
 *     helper, which is just a thin wrapper around a module-scoped
 *     event-emitter. The parent (admin-register.jsx) holds the loading
 *     state directly and re-renders this toast via the `toast.show`
 *     config + a re-mount when `isLoading` flips.
 *
 * The visual treatment (round pill, muted-vs-success icon chip, animated
 * width morph via LinearTransition) is verbatim from upstream.
 */
const StyledFeather = withUniwind(Feather);

export const CreatingAccountToast = (props: ToastComponentProps) => {
  const { id, hide } = props;
  // `isLoading` is passed through `toast.show({ component: (props) =>
  // <CreatingAccountToast {...props} isLoading={...} /> })` — the parent
  // re-renders the toast by re-calling `toast.show` with a fresh
  // component closure when `isLoading` flips. See admin-register.jsx.
  const isLoading = props.isLoading ?? true;
  const themeColorMuted = useThemeColor('muted');

  // Same auto-hide-on-success behaviour as the upstream example: once
  // loading flips to false, wait 750ms then dismiss the toast.
  useEffect(() => {
    if (!isLoading) {
      const t = setTimeout(() => {
        hide(id);
      }, 750);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isLoading, hide, id]);

  return (
    <Toast
      // @ts-ignore — LinearTransition config matches the upstream example.
      layout={LinearTransition.springify().mass(2)}
      className={cn(
        'mx-auto flex-row gap-3 rounded-full p-2',
        isLoading ? 'w-[170px]' : 'w-[140px]'
      )}
      isSwipeable={false}
      {...props}
    >
      <View className="flex-1 flex-row items-center gap-2">
        <View
          className={cn(
            'size-7 items-center justify-center rounded-full',
            isLoading ? 'bg-muted/10' : 'bg-success/10'
          )}
        >
          {isLoading ? (
            <Spinner size="sm" color={themeColorMuted} />
          ) : (
            <StyledFeather name="check" size={18} className="text-success" />
          )}
        </View>
        <Toast.Title
          className={cn(
            'text-sm',
            isLoading ? 'text-muted/75' : 'text-success'
          )}
          maxFontSizeMultiplier={1}
        >
          {isLoading ? 'Creating Account' : 'OTP send'}
        </Toast.Title>
      </View>
    </Toast>
  );
};
