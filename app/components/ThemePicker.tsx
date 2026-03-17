import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { ThemeConfig } from '../theme/themes';

const DRAWER_WIDTH = 300;
const CARD_WIDTH = (DRAWER_WIDTH - 48) / 2;

interface ThemeCardProps {
  item: ThemeConfig;
  isActive: boolean;
  onPress: (id: string) => void;
}

const ThemeCard: React.FC<ThemeCardProps> = ({ item, isActive, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.94,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(item.id)}
        style={[
          styles.card,
          isActive ? [styles.cardActive, { 
            borderColor: item.accentPrimary,
            shadowColor: item.accentPrimary,
          }] : styles.cardInactive
        ]}
      >
        {item.backgroundImage ? (
          <Image 
            source={item.backgroundImage}
            style={StyleSheet.absoluteFillObject}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient
            colors={item.backgroundColors as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        )}
        
        {/* Fake message bubble overlay */}
        <LinearGradient
          colors={item.userBubbleColors as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fakeBubble}
        />
        
        <Text style={styles.emoji}>{item.emoji}</Text>
        <Text style={styles.themeName}>{item.name}</Text>
        
        {isActive && (
          <View style={[styles.checkmarkBadge, { backgroundColor: item.accentPrimary }]}>
            <Text style={styles.checkmarkText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function ThemePicker() {
  const { theme, themeId, setTheme, allThemes } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>appearance</Text>
      <View style={styles.grid}>
        {allThemes.map((t) => (
          <ThemeCard 
            key={t.id} 
            item={t} 
            isActive={t.id === themeId} 
            onPress={(id: string) => setTheme(id as any)} 
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  card: {
    width: CARD_WIDTH,
    height: 88,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 10,
  },
  cardActive: {
    borderWidth: 2,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
  },
  cardInactive: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  fakeBubble: {
    position: 'absolute',
    top: 16,
    right: 32,
    width: 32,
    height: 16,
    borderRadius: 8,
    opacity: 0.8,
  },
  emoji: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 16,
  },
  themeName: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    fontFamily: 'DMSans_500Medium',
    fontWeight: '500',
    fontSize: 12,
    color: '#FFF',
  },
  checkmarkBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  }
});
