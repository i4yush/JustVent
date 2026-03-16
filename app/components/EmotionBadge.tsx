import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { COLORS, EMOTION_EMOJIS, EMOTION_DOT_COLORS, SHADOWS } from '../constants/theme';

interface EmotionBadgeProps {
  emotion: string;
  moodContext: string;
}

export default function EmotionBadge({ emotion, moodContext }: EmotionBadgeProps) {
  const emoji = EMOTION_EMOJIS[emotion] || EMOTION_EMOJIS.neutral;
  const dotColor = EMOTION_DOT_COLORS[emotion] || EMOTION_DOT_COLORS.neutral;

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Scale + opacity spring on emotion change
    scaleAnim.setValue(0.85);
    opacityAnim.setValue(0);
    rotateAnim.setValue(-1);

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(rotateAnim, {
        toValue: 0,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [emotion]);

  const rotate = rotateAnim.interpolate({
    inputRange: [-1, 0],
    outputRange: ['-15deg', '0deg'],
  });

  const webGlassStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    boxShadow: SHADOWS.glass,
  } : {};

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim,
        },
        webGlassStyle as any,
      ]}
    >
      <View style={[styles.dotIndicator, { backgroundColor: dotColor }]} />
      <Text style={styles.text}>
        feeling {emotion}{' '}
      </Text>
      <Animated.Text style={[styles.emoji, { transform: [{ rotate }] }]}>
        {emoji}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 30,
    marginVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  text: {
    fontSize: 13,
    color: COLORS.textEmphasis,
    fontWeight: '600',
  },
  emoji: {
    fontSize: 16,
  },
});
