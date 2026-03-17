import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';
import { useGoogleAuth, handleGoogleSignIn } from '../utils/auth';

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [request, response, promptAsync] = useGoogleAuth();

  // Entrance animations
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(40)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  // Floating orb animations
  const orb1X = useRef(new Animated.Value(0)).current;
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb2X = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 8,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Card entrance (delayed)
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(cardTranslateY, {
          toValue: 0,
          friction: 8,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }, 200);

    // Floating orb loops
    const createLoop = (
      xVal: Animated.Value,
      yVal: Animated.Value,
      xRange: [number, number],
      yRange: [number, number],
      duration: number
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(xVal, { toValue: xRange[1], duration, useNativeDriver: true }),
            Animated.timing(yVal, { toValue: yRange[1], duration, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(xVal, { toValue: xRange[0], duration, useNativeDriver: true }),
            Animated.timing(yVal, { toValue: yRange[0], duration, useNativeDriver: true }),
          ]),
        ])
      );
    };

    createLoop(orb1X, orb1Y, [-20, 20], [-15, 15], 8000).start();
    createLoop(orb2X, orb2Y, [15, -15], [20, -10], 10000).start();
  }, []);

  // Handle Google sign-in response
  useEffect(() => {
    if (response?.type === 'success') {
      // Check both params (id_token) and authentication object (idToken)
      const idToken = response.params?.id_token || response.authentication?.idToken;
      
      if (!idToken) {
        console.error('Google Auth Success but no idToken found', response);
        setError(`Sign-in failed: No ID token received. (Type: ${response.type})`);
        return;
      }

      setLoading(true);
      setError('');

      handleGoogleSignIn(idToken)
        .catch((err) => {
          console.error('Firebase sign-in error:', err);
          setError(`Sign-in failed: ${err.message || 'Please try again.'}`);
        })
        .finally(() => setLoading(false));
    } else if (response?.type === 'error') {
      setError(`Google sign-in error: ${response.error?.message || 'Unknown error'}`);
    }
  }, [response]);

  const handlePress = () => {
    setError('');
    promptAsync();
  };

  const webOrbStyle = Platform.OS === 'web' ? { filter: 'blur(80px)' } : {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Floating orbs */}
      <Animated.View
        style={[
          styles.orb,
          styles.orb1,
          webOrbStyle as any,
          {
            opacity: 0.15,
            transform: [{ translateX: orb1X }, { translateY: orb1Y }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.orb,
          styles.orb2,
          webOrbStyle as any,
          {
            opacity: 0.12,
            transform: [{ translateX: orb2X }, { translateY: orb2Y }],
          },
        ]}
      />

      {/* Logo area */}
      <Animated.View
        style={[
          styles.logoArea,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Text style={styles.logoEmoji}>💬</Text>
        <Text style={styles.logoTitle}>JustVent</Text>
        <Text style={styles.logoSubtitle}>let it out. we're listening. 🫧</Text>
      </Animated.View>

      {/* Sign-in card */}
      <Animated.View
        style={[
          styles.card,
          {
            opacity: cardOpacity,
            transform: [{ translateY: cardTranslateY }],
          },
        ]}
      >
        <Text style={styles.cardTitle}>Welcome</Text>
        <Text style={styles.cardSubtitle}>
          Sign in to save your conversations{'\n'}and pick up where you left off
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.googleButton, loading && styles.googleButtonDisabled]}
          onPress={handlePress}
          disabled={loading || !request}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#333" />
          ) : (
            <>
              <Text style={styles.googleLogo}>G</Text>
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.deepBackground,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  // Floating orbs
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orb1: {
    width: 350,
    height: 350,
    backgroundColor: '#5B8DEF',
    top: -80,
    left: -80,
  },
  orb2: {
    width: 300,
    height: 300,
    backgroundColor: '#5B8DEF',
    bottom: -60,
    right: -60,
  },
  // Logo
  logoArea: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  logoTitle: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.textPrimary,
  },
  logoSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  // Card
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 32,
    paddingHorizontal: 28,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  errorText: {
    fontSize: 13,
    color: '#E85454',
    marginBottom: 16,
    textAlign: 'center',
  },
  // Google button
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 28,
    width: '100%',
    minHeight: 52,
  },
  googleButtonDisabled: {
    opacity: 0.6,
  },
  googleLogo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
    marginRight: 12,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
});
