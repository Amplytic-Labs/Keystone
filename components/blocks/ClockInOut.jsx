import React, { useState, useEffect } from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';

/**
 * ClockInOut — Interactive clock in/out button card.
 * Built on HeroUI Card so it inherits the same elevation/border system.
 *
 * State machine:
 *   - Not Clocked In → primaryContainer background, fingerprint icon
 *   - Clocked In → primary background, switches to statusSuccess color
 */
export function ClockInOut({ onPress }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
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

  const bgColor = isClockedIn ? colors.statusSuccess : colors.primaryContainer;
  const textColor = '#ffffff';

  return (
    <Pressable onPress={handlePress}>
      <Card
        style={{
          backgroundColor: bgColor,
          borderColor: 'transparent',
          borderWidth: 0,
          borderRadius: 16,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.2 : 0.1,
          shadowRadius: 15,
          elevation: 4,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text
            style={{
              fontSize: 11,
              lineHeight: 16,
              fontWeight: '700',
              letterSpacing: 0.08,
              color: textColor,
              opacity: 0.9,
              textTransform: 'uppercase',
            }}
          >
            Current Status
          </Text>
          <Text style={{ fontSize: 24, lineHeight: 32, color: textColor, fontWeight: '600' }}>
            {isClockedIn ? 'Clocked In' : 'Not Clocked In'}
          </Text>
          <Text
            style={{
              fontSize: 14,
              lineHeight: 20,
              fontWeight: '500',
              letterSpacing: 0.05,
              color: textColor,
              opacity: 0.75,
            }}
          >
            {currentTime}
          </Text>
        </View>

        <View
          style={{
            padding: 8,
            borderRadius: 999,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.20)',
          }}
        >
          <Icon icon="material-community:fingerprint" size={32} color={textColor} />
        </View>
      </Card>
    </Pressable>
  );
}
