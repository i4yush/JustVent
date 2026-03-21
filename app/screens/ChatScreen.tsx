import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import { User } from 'firebase/auth';
import { LinearGradient } from 'expo-linear-gradient';

import MessageBubble from '../components/MessageBubble';
import TypingIndicator from '../components/TypingIndicator';
import EmotionBadge from '../components/EmotionBadge';
import { sendMessage, ChatResponse } from '../utils/api';
import {
  createConversation,
  addMessage as addFirestoreMessage,
  getMessages,
  updateConversationMeta,
} from '../utils/chatStorage';
import { useTheme } from '../theme/ThemeContext';
import { getThemeFonts } from '../theme/themes';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  emotion?: string;
}

interface ChatScreenProps {
  user: User;
  conversationId: string | null;
  onOpenDrawer: () => void;
  onNewChat: () => void;
  onConversationCreated: (id: string) => void;
  onConversationUpdated: () => void;
}

export default function ChatScreen({
  user,
  conversationId: initialConversationId,
  onOpenDrawer,
  onNewChat,
  onConversationCreated,
  onConversationUpdated,
}: ChatScreenProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [moodContext, setMoodContext] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [language, setLanguage] = useState<'english' | 'hinglish'>('english');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  // Theme support
  const { theme, isTransitioning } = useTheme();
  const themeFadeAnim = useRef(new Animated.Value(1)).current;
  const fonts = getThemeFonts(theme.fontStyle);

  const conversationIdRef = useRef<string | null>(initialConversationId);
  const messageCountRef = useRef(0);
  const flatListRef = useRef<FlatList>(null);

  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const emptyOrbScale = useRef(new Animated.Value(1)).current;
  const sendScale = useRef(new Animated.Value(1)).current;
  const sendPulse = useRef(new Animated.Value(1)).current;
  const focusBorderAnim = useRef(new Animated.Value(0)).current;

  // Fade transition for theme switching
  useEffect(() => {
    if (isTransitioning) {
      Animated.timing(themeFadeAnim, { toValue: 0.2, duration: 150, useNativeDriver: true }).start();
    } else {
      Animated.timing(themeFadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    }
  }, [isTransitioning, themeFadeAnim]);

  useEffect(() => {
    if (initialConversationId) {
      loadExistingMessages(initialConversationId);
    }
  }, []);

  const loadExistingMessages = async (convId: string) => {
    setIsLoadingMessages(true);
    try {
      const stored = await getMessages(user.uid, convId);
      const loaded: Message[] = stored.map((m, i) => ({
        id: m.id || `loaded-${i}`,
        content: m.content,
        role: m.role,
        emotion: m.emotion,
      })).reverse();
      setMessages(loaded);
      messageCountRef.current = loaded.length;

      const lastAssistant = [...stored].reverse().find(m => m.role === 'assistant');
      if (lastAssistant?.emotion) {
        setCurrentEmotion(lastAssistant.emotion);
      }
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(headerTranslateY, {
        toValue: 0,
        friction: 8,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(emptyOrbScale, { toValue: 1.08, duration: 1500, useNativeDriver: true }),
        Animated.timing(emptyOrbScale, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    Animated.timing(focusBorderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  const inputBorderColor = focusBorderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.inputBorder, theme.inputFocusBorder],
  });

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const pulseSendButton = () => {
    sendPulse.setValue(1);
    Animated.sequence([
      Animated.timing(sendPulse, { toValue: 1.1, duration: 100, useNativeDriver: true }),
      Animated.timing(sendPulse, { toValue: 1, duration: 100, useNativeDriver: true })
    ]).start();
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isTyping) return;

    pulseSendButton();

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      content: text,
      role: 'user',
    };

    setMessages(prev => [userMessage, ...prev]);
    setInputText('');
    setIsTyping(true);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });

    let convId = conversationIdRef.current;
    if (!convId) {
      try {
        convId = await createConversation(user.uid, text);
        conversationIdRef.current = convId;
        onConversationCreated(convId);
      } catch (err) {
        console.error('Failed to create conversation:', err);
      }
    }

    try {
      const sessionId = convId || `session-${Date.now()}`;
      console.log('Sending message to backend...', { sessionId, text, userId: user.uid });
      const startTime = Date.now();
      const response: ChatResponse = await sendMessage(sessionId, text, language, user.uid);
      console.log(`Received response in ${Date.now() - startTime}ms`, response);

      if (response.preMessage) {
        const preMsg: Message = {
          id: `msg-${Date.now()}-pre`,
          content: response.preMessage,
          role: 'assistant',
          emotion: response.emotion,
        };
        setMessages(prev => [preMsg, ...prev]);

        const preDelay = Math.min(800 + response.preMessage.length * 12, 3500);
        await delay(preDelay);
      }

      const typingDelay = Math.min(800 + response.reply.length * 12, 3500);
      await delay(typingDelay);

      const botMessage: Message = {
        id: `msg-${Date.now()}-bot`,
        content: response.reply,
        role: 'assistant',
        emotion: response.emotion,
      };

      setIsTyping(false);
      setMessages(prev => [botMessage, ...prev]);
      setCurrentEmotion(response.emotion);
      setMoodContext(response.moodContext);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });

      if (convId) {
        try {
          await addFirestoreMessage(user.uid, convId, {
            role: 'user',
            content: text,
            emotion: response.emotion,
          });
          await addFirestoreMessage(user.uid, convId, {
            role: 'assistant',
            content: response.reply,
            emotion: response.emotion,
          });
          messageCountRef.current += 2;
          await updateConversationMeta(user.uid, convId, {
            emotion: response.emotion,
            messageCount: messageCountRef.current,
          });
          onConversationUpdated();
        } catch (err) {
          console.error('Failed to save messages to Firestore:', err);
        }
      }
    } catch (err) {
      console.error('Chat handleSend failed:', err);
      setIsTyping(false);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-err`,
        content: "Hey, I'm having a little moment right now. Give me a sec 🫧",
        role: 'assistant',
      };
      setMessages(prev => [errorMessage, ...prev]);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  };

  const renderItem = ({ item }: { item: Message }) => (
    <MessageBubble message={item.content} role={item.role} emotion={item.emotion} />
  );

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const yOffset = event.nativeEvent.contentOffset.y;
    setShowScrollDown(yOffset > 100);
  };

  const scrollToBottom = () => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const webHeaderStyle = Platform.OS === 'web' ? { backdropFilter: `blur(${theme.glassBlur}px)`, WebkitBackdropFilter: `blur(${theme.glassBlur}px)` } : {};
  const webInputContainerStyle = Platform.OS === 'web' ? { backdropFilter: `blur(${theme.glassBlur}px)`, WebkitBackdropFilter: `blur(${theme.glassBlur}px)` } : {};

  return (
    <Animated.View style={[styles.container, { backgroundColor: theme.backgroundColors[0], opacity: themeFadeAnim }]}>
      <StatusBar barStyle="light-content" />

      {/* Background handling: Use image if available, else fallback to gradient */}
      {theme.backgroundImage ? (
        <Image 
          source={theme.backgroundImage}
          style={[StyleSheet.absoluteFillObject, { width: '100%', height: '100%' }]}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient 
          colors={theme.backgroundColors as any}
          style={StyleSheet.absoluteFillObject}
        />
      )}
      <LinearGradient 
        colors={['transparent', 'rgba(0,0,0,0.5)']}
        style={[StyleSheet.absoluteFillObject, { pointerEvents: 'none' } as any]} 
      />

      {theme.glowOrbs.map((orb, index) => (
        <View 
          key={index}
          style={[
            styles.orb,
            { 
              pointerEvents: 'none',
              backgroundColor: orb.color,
              width: orb.size,
              height: orb.size,
              borderRadius: orb.size / 2,
              ...(orb.position === 'top-right' ? { top: -50, right: -50 } : { bottom: 50, left: -50 }),
              ...Platform.select({ web: { filter: `blur(${orb.size / 4}px)` } }),
            }
          ]} 
        />
      ))}

      {/* Glass Header */}
      <Animated.View
         style={[
           styles.header,
           webHeaderStyle as any,
           { 
             backgroundColor: theme.headerBg,
             borderBottomColor: theme.headerBorder,
             transform: [{ translateY: headerTranslateY }], 
             opacity: headerOpacity 
           },
         ]}
      >
        <SafeAreaView style={styles.headerSafeArea}>
           <View style={styles.headerRow}>
             <TouchableOpacity style={styles.hamburger} onPress={onOpenDrawer} activeOpacity={0.7}>
               <View style={styles.hamburgerLine} />
               <View style={styles.hamburgerLine} />
               <View style={styles.hamburgerLine} />
             </TouchableOpacity>

             <View style={styles.headerCenter}>
               <Text style={[styles.headerTitle, { color: theme.textPrimary, fontFamily: fonts.heading }]}>JustVent</Text>
             </View>

             {user.photoURL ? (
                 <Image source={{ uri: user.photoURL }} style={[styles.avatarImage, { borderColor: theme.accentSecondary }]} />
             ) : (
                 <View style={[styles.avatarPlaceholder, { borderColor: theme.accentSecondary }]} />
             )}
           </View>
        </SafeAreaView>
      </Animated.View>

      <View style={{ zIndex: 10 }}>
        <EmotionBadge emotion={currentEmotion} moodContext={moodContext} />
      </View>

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {isLoadingMessages ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.accentPrimary} />
            <Text style={[styles.loadingText, { color: theme.textMuted, fontFamily: fonts.body }]}>Loading messages...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            inverted
            onScroll={handleScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Animated.View style={[
                  styles.emptyOrb, 
                  { 
                    transform: [{ scale: emptyOrbScale }], 
                    backgroundColor: theme.emptyStateCircleBg,
                    borderColor: theme.emptyStateCircleBorder
                  }
                ]}>
                  <Text style={{ fontFamily: fonts.heading, fontWeight: 'bold', fontSize: 32, color: theme.accentPrimary, opacity: 0.8 }}>jv</Text>
                </Animated.View>
                <Text style={[styles.emptyText, { color: theme.textPrimary, fontFamily: fonts.heading }]}>
                  what's on your mind?
                </Text>
                <Text style={[styles.emptySubtext, { color: theme.textSecondary, fontFamily: fonts.body }]}>
                  I'm here to listen, no judgment.
                </Text>
              </View>
            }
            ListHeaderComponent={
              isTyping ? <View style={{ paddingVertical: 8 }}><TypingIndicator /></View> : null
            }
          />
        )}

        {showScrollDown && (
          <TouchableOpacity style={[styles.scrollDownButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]} onPress={scrollToBottom}>
            <Text style={[styles.scrollDownText, { color: theme.textPrimary, fontFamily: fonts.body }]}>↓ scroll to latest</Text>
          </TouchableOpacity>
        )}

        <SafeAreaView style={[styles.inputDockSafeArea, { backgroundColor: theme.inputBarBg }]}>
          <View style={[styles.inputContainer, webInputContainerStyle as any]}>
            <Animated.View style={[
              styles.inputWrapper, 
              { 
                backgroundColor: theme.inputBg, 
                borderColor: inputBorderColor,
                shadowColor: theme.accentPrimary,
                shadowOpacity: isFocused ? 0.3 : 0,
                shadowRadius: 10,
                elevation: isFocused ? 4 : 0,
              }
            ]}>
              <TextInput
                style={[
                  styles.input, 
                  { color: theme.textPrimary, fontFamily: fonts.body },
                  Platform.OS === 'web' && { outlineStyle: 'none' } as any
                ]}
                value={inputText}
                onChangeText={setInputText}
                placeholder="what's on your mind..."
                placeholderTextColor={theme.textMuted}
                multiline
                maxLength={1000}
                onSubmitEditing={Platform.OS === 'android' ? handleSend : undefined}
                returnKeyType="send"
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                blurOnSubmit={false}
                onKeyPress={(e: any) => {
                  if (e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
                    e.preventDefault();
                    if (Platform.OS !== 'android') {
                      handleSend();
                    }
                  }
                }}
              />
            </Animated.View>
            <Animated.View style={[{ transform: [{ scale: sendPulse }] }]}>
              <TouchableOpacity
                style={[styles.sendButtonContainer, !inputText.trim() && { opacity: 0.4 }]}
                onPress={handleSend}
                disabled={!inputText.trim() || isTyping}
                activeOpacity={0.8}
                onPressIn={() => Animated.spring(sendScale, { toValue: 0.92, useNativeDriver: true }).start()}
                onPressOut={() => Animated.spring(sendScale, { toValue: 1, useNativeDriver: true }).start()}
              >
                  <Animated.View style={[styles.sendButtonGlow, { shadowColor: theme.sendButtonGlow, transform: [{ scale: sendScale }] }]}>
                      <LinearGradient
                        colors={(inputText.trim() ? theme.sendButtonColors : ['#475569', '#334155']) as any}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.sendButtonInner}
                      >
                        <Text style={styles.sendButtonText}>↑</Text>
                      </LinearGradient>
                  </Animated.View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orb: {
    position: 'absolute',
  },
  header: {
    borderBottomWidth: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    zIndex: 100,
  },
  headerSafeArea: {
    width: '100%',
  },
  headerRow: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  hamburger: {
    width: 32,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  hamburgerLine: {
    width: 18,
    height: 2,
    backgroundColor: '#94A3B8',
    marginBottom: 3,
    borderRadius: 2,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontWeight: '600',
    fontSize: 20,
    letterSpacing: 0.5,
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: '#1E293B',
  },
  chatArea: {
    flex: 1,
  },
  messagesList: {
    paddingTop: 120, 
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyOrb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontWeight: '600',
    fontSize: 22,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    fontStyle: 'italic',
  },
  inputDockSafeArea: {
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 12 : 24,
    paddingTop: 12,
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  inputWrapper: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 24,
    marginRight: 10,
  },
  input: {
    minHeight: 46,
    maxHeight: 120,
    paddingHorizontal: 18,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 15,
  },
  sendButtonContainer: {
    width: 46,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonGlow: {
    width: 46,
    height: 46,
    borderRadius: 23,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  sendButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollDownButton: {
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    ...Platform.select({ web: { backdropFilter: 'blur(10px)' } }),
    zIndex: 10,
  },
  scrollDownText: {
    fontSize: 13,
  }
});
