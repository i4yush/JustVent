import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface EmotionBadgeProps {
  emotion: string;
  moodContext: string;
}

const BADGE_COLORS: Record<string, { text: string; emoji: string }> = {
  neutral:  { text: '#94A3B8', emoji: '🫧' },
  sadness:  { text: '#93C5FD', emoji: '🌧️' },
  joy:      { text: '#86EFAC', emoji: '✨' },
  anger:    { text: '#FCA5A5', emoji: '🔥' },
  anxiety:  { text: '#C4B5FD', emoji: '🌪️' },
  surprise: { text: '#FCD34D', emoji: '💫' },
};

export default function EmotionBadge({ emotion, moodContext }: EmotionBadgeProps) {
  const currentKey = emotion ? emotion.toLowerCase() : 'neutral';
  const current = BADGE_COLORS[currentKey] || BADGE_COLORS.neutral;
  const { theme } = useTheme();

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    scaleAnim.setValue(0.95);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [emotion]);

  const webGlassStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  } : {};

  return (
    <Animated.View
      style={[
        styles.badge,
        { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder, transform: [{ scale: scaleAnim }] },
        webGlassStyle as any,
      ]}
    >
      <View style={[styles.dotIndicator, { backgroundColor: current.text }]} />
      <Text style={[styles.text, { color: current.text }]}>
        feeling {currentKey}{' '}
      </Text>
      <Text style={styles.emoji}>
        {current.emoji}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontFamily: 'DMSans_500Medium',
    fontWeight: '500',
    fontSize: 13,
  },
  emoji: {
    fontSize: 14,
  },
});
