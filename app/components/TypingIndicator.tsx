import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Text, Platform } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export default function TypingIndicator() {
  const dot1 = useRef(new Animated.Value(0.6)).current;
  const dot2 = useRef(new Animated.Value(0.6)).current;
  const dot3 = useRef(new Animated.Value(0.6)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const { theme } = useTheme();

  useEffect(() => {
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    const createDotAnimation = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0.6,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      );

    const anim1 = createDotAnimation(dot1, 0);
    const anim2 = createDotAnimation(dot2, 150);
    const anim3 = createDotAnimation(dot3, 300);

    anim1.start();
    anim2.start();
    anim3.start();

    return () => {
      anim1.stop();
      anim2.stop();
      anim3.stop();
    };
  }, [dot1, dot2, dot3, fadeIn]);

  const webContainerStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  } : {};

  return (
    <Animated.View style={[styles.wrapper, { opacity: fadeIn }]}>
      <View style={[
        styles.bubble, 
        webContainerStyle as any,
        { backgroundColor: theme.botBubbleBg, borderColor: theme.botBubbleBorder }
      ]}>
        <Animated.View style={[styles.dot, { transform: [{ scale: dot1 }], backgroundColor: theme.typingDotColor }]} />
        <Animated.View style={[styles.dot, { transform: [{ scale: dot2 }], backgroundColor: theme.typingDotColor }]} />
        <Animated.View style={[styles.dot, { transform: [{ scale: dot3 }], backgroundColor: theme.typingDotColor }]} />
      </View>
      <Text style={[styles.thinkingText, { color: theme.textMuted }]}>JustVent is thinking...</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginLeft: 12,
    marginVertical: 4,
    alignSelf: 'flex-start',
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginHorizontal: 3,
  },
  thinkingText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  }
});
