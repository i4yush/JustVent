import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
  Dimensions,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { EMOTION_DOT_COLORS } from '../constants/theme';
import { Conversation } from '../utils/chatStorage';
import { User } from 'firebase/auth';
import { useTheme } from '../theme/ThemeContext';
import ThemePicker from './ThemePicker';

const DRAWER_WIDTH = 300;

interface ConversationDrawerProps {
  visible: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onSignOut: () => void;
  user: User;
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function themeColorToRgba(color: string, opacity: number) {
  if (!color) return `rgba(255,255,255,${opacity})`;
  
  // Handle rgba/rgb strings
  if (color.includes('rgba') || color.includes('rgb')) {
    // If it's already rgba, we just try to swap the alpha if possible, 
    // but simplest is to just use the color since it likely already has some transparency
    return color; 
  }

  // Handle Hex
  let hex = color.replace('#', '');
  if (hex.length === 3) {
    hex = hex.split('').map(x => x + x).join('');
  }
  
  if (hex.length !== 6) return `rgba(255,255,255,${opacity})`;

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export default function ConversationDrawer({
  visible,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onSignOut,
  user,
}: ConversationDrawerProps) {
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const { theme } = useTheme();

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: -DRAWER_WIDTH,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translateX, overlayOpacity]);

  const handleLongPress = (id: string, title: string) => {
    Alert.alert(
      'Delete Conversation',
      `Delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteConversation(id),
        },
      ]
    );
  };

  const renderConversation = ({ item }: { item: Conversation }) => {
    const isActive = item.id === activeConversationId;
    const dotColor = EMOTION_DOT_COLORS[item.emotion] || EMOTION_DOT_COLORS.neutral;

    return (
      <View style={{ marginBottom: 4 }}>
        <TouchableOpacity
          style={[
            styles.convItem, 
            isActive && {
              backgroundColor: themeColorToRgba(theme.accentPrimary, 0.2),
              borderColor: themeColorToRgba(theme.accentPrimary, 0.4),
              borderWidth: 1,
            }
          ]}
          onPress={() => onSelectConversation(item.id)}
          onLongPress={() => handleLongPress(item.id, item.title)}
          activeOpacity={0.6}
        >
          <View style={[styles.emotionDot, { backgroundColor: dotColor }]} />
          <View style={styles.convTextContainer}>
            <Text style={[styles.convTitle, { color: theme.textPrimary }]} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={[styles.convTime, { color: theme.textMuted }]}>{getTimeAgo(item.updatedAt)}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (!visible) return null;

  return (
    <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'box-none' } as any]}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.drawer, { 
        transform: [{ translateX }],
        backgroundColor: theme.glassBg,
        borderRightColor: theme.glassBorder
      }]}>
        <View style={styles.profileArea}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: theme.accentPrimary }]}>
              <Text style={styles.avatarLetter}>
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.profileText}>
            <Text style={[styles.profileName, { color: theme.textPrimary }]} numberOfLines={1}>
              {user.displayName || 'User'}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.textSecondary }]} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.newChatButton, { 
            backgroundColor: themeColorToRgba(theme.accentPrimary, 0.1), 
            borderColor: themeColorToRgba(theme.accentPrimary, 0.4)
          }]}
          onPress={onNewChat}
          activeOpacity={0.7}
        >
          <Text style={[styles.newChatIcon, { color: theme.accentPrimary }]}>＋</Text>
          <Text style={[styles.newChatText, { color: theme.accentPrimary }]}>New Chat</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          style={styles.convList}
          contentContainerStyle={styles.convListContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No conversations yet.{'\n'}Start venting! 🫧
              </Text>
            </View>
          }
        />

        <View style={styles.divider} />
        
        <ThemePicker />
        
        <View style={styles.divider} />

        <View style={styles.bottomArea}>
          <TouchableOpacity
            style={[
              styles.signOutButton, 
              { 
                backgroundColor: theme.glassBg, 
                borderColor: theme.glassBorder 
              }
            ]}
            onPress={onSignOut}
            activeOpacity={0.7}
          >
            <Text style={[styles.signOutText, { color: theme.textMuted }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    borderRightWidth: 1,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
  },
  profileArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  newChatIcon: {
    fontSize: 20,
    marginRight: 10,
    fontWeight: '700',
  },
  newChatText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 12,
    marginHorizontal: 16,
  },
  convList: {
    flex: 1,
  },
  convListContent: {
    paddingHorizontal: 12,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 2,
  },
  emotionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  convTextContainer: {
    flex: 1,
  },
  convTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  convTime: {
    fontSize: 11,
    marginTop: 2,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  signOutButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 20,
    // Add micro-shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
      web: {
        backdropFilter: 'blur(10px)',
      }
    }),
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  bottomArea: {
    marginTop: 'auto',
  },
});
