import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';

interface MessageBubbleProps {
  message: string;
  role: 'user' | 'assistant';
  emotion?: string;
}

export default function MessageBubble({ message, role }: MessageBubbleProps) {
  const isUser = role === 'user';
  const translateY = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const { theme } = useTheme();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const webAssistantStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  } : {};

  // Simple current timestamp format for illustration
  const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Animated.View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
        { transform: [{ translateY }], opacity },
      ]}
    >
      {isUser ? (
        <LinearGradient
          colors={theme.userBubbleColors as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.userBubble, { shadowColor: theme.accentPrimary }]}
        >
          <Text style={[styles.userText, { color: theme.userBubbleText }]}>{message}</Text>
        </LinearGradient>
      ) : (
        <View style={[
          styles.bubble, 
          styles.assistantBubble, 
          webAssistantStyle as any,
          { backgroundColor: theme.botBubbleBg, borderColor: theme.botBubbleBorder }
        ]}>
          <Text style={[styles.assistantText, { color: theme.botBubbleText }]}>{message}</Text>
        </View>
      )}
      <Text style={[styles.timestamp, { alignSelf: isUser ? 'flex-end' : 'flex-start', color: theme.textMuted }]}>{timeString}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '75%',
    marginVertical: 4,
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  assistantContainer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 4,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
      },
      default: {
        shadowOpacity: 0.3,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
      }
    }),
  },
  assistantBubble: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  userText: {
    fontFamily: 'DMSans_400Regular', // Default fallback
    fontSize: 15,
  },
  assistantText: {
    fontFamily: 'DMSans_400Regular', // Default fallback
    fontSize: 15,
  },
  timestamp: {
    fontFamily: 'DMSans_400Regular', // Default fallback
    fontSize: 11,
    marginTop: 2,
    marginHorizontal: 4,
  }
});
