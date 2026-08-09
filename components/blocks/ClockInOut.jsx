import React, { useState, useEffect } from 'react';
import { View, Pressable } from 'react-native';
import { Text } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';

import { hexToRgba } from '@/lib/color-utils';

/**
 * ClockInOut — Interactive clock in/out button card.
 *
 * From stitch code:
 *   col-span-2 bg-primary-container text-on-primary-container rounded-xl p-gap-md shadow-sm
 *   flex-row items-center justify-between
 *   Left: "CURRENT STATUS" label-caps, "Not Clocked In"/"Clocked In" headline-md, current time
 *   Right: fingerprint icon in circle (bg-on-primary-container/20)
 *   Toggles on press: changes bg to primary, text to on-primary
 */
export function ClockInOut({ onPress }) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [currentTime, setCurrentTime] = useState('--:-- --');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      setCurrentTime(`${displayHours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handlePress = () => {
    setIsClockedIn((prev) => {
      const newVal = !prev;
      onPress?.(newVal);
      return newVal;
    });
  };

  const bgColor = isClockedIn ? colors.primary : colors.primaryContainer;
  const textColor = isClockedIn ? colors.onPrimary : colors.onPrimaryContainer;
  const iconBgColor = hexToRgba(
    isClockedIn ? colors.onPrimary : colors.onPrimaryContainer,
    0.2
  );

  return (
    <Pressable
      onPress={handlePress}
      className="rounded-xl p-4 flex-row items-center justify-between active:opacity-90"
      style={{ backgroundColor: bgColor }}
    >
      {/* Left: Status Info */}
      <View className="gap-1">
        <Text
          className="font-bold uppercase"
          style={{ fontSize: 11, letterSpacing: 0.08, color: textColor, opacity: 0.9 }}
        >
          Current Status
        </Text>
        <Text
          className="font-semibold"
          style={{ fontSize: 24, lineHeight: 32, color: textColor }}
        >
          {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
        </Text>
        <Text
          className="font-medium"
          style={{ fontSize: 14, letterSpacing: 0.05, color: textColor, opacity: 0.75 }}
        >
          {currentTime}
        </Text>
      </View>

      {/* Right: Fingerprint Icon in circle */}
      <View
        className="p-2 rounded-full items-center justify-center"
        style={{ backgroundColor: iconBgColor }}
      >
        <Icon icon="material-community:fingerprint" size={32} color={textColor} />
      </View>
    </Pressable>
  );
}
