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
} from 'react-native';
import { User } from 'firebase/auth';

import MessageBubble from '../components/MessageBubble';
import TypingIndicator from '../components/TypingIndicator';
import EmotionBadge from '../components/EmotionBadge';
import { sendMessage, ChatResponse } from '../utils/api';
import { COLORS, EMOTION_GRADIENTS, SHADOWS } from '../constants/theme';
import {
  createConversation,
  addMessage as addFirestoreMessage,
  getMessages,
  updateConversationMeta,
} from '../utils/chatStorage';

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

  // Track conversation ID for this session
  const conversationIdRef = useRef<string | null>(initialConversationId);
  const messageCountRef = useRef(0);
  const flatListRef = useRef<FlatList>(null);

  // Background gradient animation values
  const gradientTopAnim = useRef(new Animated.Value(0)).current;
  const gradientBottomAnim = useRef(new Animated.Value(0)).current;
  const [prevEmotionIndex, setPrevEmotionIndex] = useState(0);

  // Header entrance animation
  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;

  // Floating orb animations
  const orb1X = useRef(new Animated.Value(0)).current;
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb1Opacity = useRef(new Animated.Value(0.14)).current;
  const orb2X = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;
  const orb2Opacity = useRef(new Animated.Value(0.12)).current;
  const orb3X = useRef(new Animated.Value(0)).current;
  const orb3Y = useRef(new Animated.Value(0)).current;
  const orb3Opacity = useRef(new Animated.Value(0.16)).current;

  // Empty state pulsing orb
  const emptyOrbScale = useRef(new Animated.Value(1)).current;

  // Send button glow pulse
  const sendScale = useRef(new Animated.Value(1)).current;

  // Input focus border animation
  const focusBorderAnim = useRef(new Animated.Value(0)).current;

  const emotionKeys = Object.keys(EMOTION_GRADIENTS);

  // Load existing conversation messages on mount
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
      }));
      setMessages(loaded);
      messageCountRef.current = loaded.length;

      // Set emotion from last assistant message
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

  // Mount effects (animations)
  useEffect(() => {
    // Header entrance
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

    // Floating orb loops
    const createOrbLoop = (
      xVal: Animated.Value,
      yVal: Animated.Value,
      opacityVal: Animated.Value,
      xRange: [number, number],
      yRange: [number, number],
      opRange: [number, number],
      duration: number
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(xVal, { toValue: xRange[1], duration, useNativeDriver: true }),
            Animated.timing(yVal, { toValue: yRange[1], duration, useNativeDriver: true }),
            Animated.timing(opacityVal, { toValue: opRange[1], duration, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(xVal, { toValue: xRange[0], duration, useNativeDriver: true }),
            Animated.timing(yVal, { toValue: yRange[0], duration, useNativeDriver: true }),
            Animated.timing(opacityVal, { toValue: opRange[0], duration, useNativeDriver: true }),
          ]),
        ])
      );
    };

    createOrbLoop(orb1X, orb1Y, orb1Opacity, [-30, 30], [-20, 20], [0.12, 0.18], 8000).start();
    createOrbLoop(orb2X, orb2Y, orb2Opacity, [20, -20], [30, -10], [0.1, 0.16], 10000).start();
    createOrbLoop(orb3X, orb3Y, orb3Opacity, [-15, 25], [-25, 15], [0.13, 0.18], 12000).start();

    // Empty state orb pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(emptyOrbScale, {
          toValue: 1.08,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(emptyOrbScale, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Background gradient on emotion change
  useEffect(() => {
    const targetIndex = emotionKeys.indexOf(currentEmotion);
    if (targetIndex === -1) return;

    gradientTopAnim.setValue(prevEmotionIndex);
    gradientBottomAnim.setValue(prevEmotionIndex);

    Animated.parallel([
      Animated.timing(gradientTopAnim, {
        toValue: targetIndex,
        duration: 800,
        useNativeDriver: false,
      }),
      Animated.timing(gradientBottomAnim, {
        toValue: targetIndex,
        duration: 800,
        useNativeDriver: false,
      }),
    ]).start();

    setPrevEmotionIndex(targetIndex);
  }, [currentEmotion]);

  // Input focus border animation
  useEffect(() => {
    Animated.timing(focusBorderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  // Send button glow pulse when text present
  useEffect(() => {
    if (inputText.trim()) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(sendScale, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(sendScale, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      sendScale.setValue(1);
    }
  }, [inputText]);

  const gradientTopColor = gradientTopAnim.interpolate({
    inputRange: emotionKeys.map((_, i) => i),
    outputRange: emotionKeys.map(k => EMOTION_GRADIENTS[k][0]),
    extrapolate: 'clamp',
  });

  const gradientBottomColor = gradientBottomAnim.interpolate({
    inputRange: emotionKeys.map((_, i) => i),
    outputRange: emotionKeys.map(k => EMOTION_GRADIENTS[k][1]),
    extrapolate: 'clamp',
  });

  const inputBorderColor = focusBorderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0.15)', 'rgba(91,141,239,0.6)'],
  });

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      content: text,
      role: 'user',
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Create conversation on first message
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
      const response: ChatResponse = await sendMessage(sessionId, text, language, user.uid);

      if (response.preMessage) {
        const preMsg: Message = {
          id: `msg-${Date.now()}-pre`,
          content: response.preMessage,
          role: 'assistant',
          emotion: response.emotion,
        };
        setMessages(prev => [...prev, preMsg]);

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
      setMessages(prev => [...prev, botMessage]);
      setCurrentEmotion(response.emotion);
      setMoodContext(response.moodContext);

      // Save to Firestore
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
      setIsTyping(false);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-err`,
        content: "Hey, I'm having a little moment right now. Give me a sec 🫧",
        role: 'assistant',
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const renderItem = ({ item }: { item: Message }) => (
    <MessageBubble message={item.content} role={item.role} emotion={item.emotion} />
  );

  const webHeaderStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
  } : {};

  const webHeaderTitleStyle = Platform.OS === 'web' ? {
    textShadow: SHADOWS.headerGlow,
  } : {};

  const webInputContainerStyle = Platform.OS === 'web' ? {
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    boxShadow: SHADOWS.inputDock,
  } : {};

  const webSendGlowStyle = Platform.OS === 'web' && inputText.trim() ? {
    boxShadow: SHADOWS.sendGlow,
  } : {};

  const webOrbStyle = Platform.OS === 'web' ? {
    filter: 'blur(80px)',
  } : {};

  const webEmptyOrbStyle = Platform.OS === 'web' ? {
    boxShadow: SHADOWS.emptyOrb,
  } : {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Animated ambient background overlay */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: gradientTopColor,
            opacity: 0.6,
          },
        ]}
      />
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: gradientBottomColor,
            opacity: 0.3,
          },
        ]}
      />

      {/* Floating orbs */}
      <Animated.View
        style={[
          styles.orb,
          styles.orb1,
          webOrbStyle as any,
          {
            opacity: orb1Opacity,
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
            opacity: orb2Opacity,
            transform: [{ translateX: orb2X }, { translateY: orb2Y }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.orb,
          styles.orb3,
          webOrbStyle as any,
          {
            opacity: orb3Opacity,
            transform: [{ translateX: orb3X }, { translateY: orb3Y }],
          },
        ]}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Glass Header */}
        <Animated.View
          style={[
            styles.header,
            webHeaderStyle as any,
            {
              transform: [{ translateY: headerTranslateY }],
              opacity: headerOpacity,
            },
          ]}
        >
          <View style={styles.headerRow}>
            {/* Hamburger menu */}
            <TouchableOpacity
              style={styles.hamburger}
              onPress={onOpenDrawer}
              activeOpacity={0.7}
            >
              <Text style={styles.hamburgerText}>☰</Text>
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={[styles.headerTitle, webHeaderTitleStyle as any]}>JustVent</Text>
              <Text style={styles.headerSubtitle}>let it out. we're listening. 🫧</Text>
            </View>

            <TouchableOpacity
              style={styles.langToggle}
              onPress={() => setLanguage(prev => prev === 'english' ? 'hinglish' : 'english')}
              activeOpacity={0.7}
            >
              <Text style={styles.langToggleText}>
                {language === 'english' ? 'EN' : 'HI'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Emotion Badge */}
        <EmotionBadge emotion={currentEmotion} moodContext={moodContext} />

        {/* Messages */}
        <KeyboardAvoidingView
          style={styles.chatArea}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={90}
        >
          {isLoadingMessages ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.accent} />
              <Text style={styles.loadingText}>Loading messages...</Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.messagesList}
              onContentSizeChange={() =>
                flatListRef.current?.scrollToEnd({ animated: true })
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Animated.View
                    style={[
                      styles.emptyOrb,
                      webEmptyOrbStyle as any,
                      { transform: [{ scale: emptyOrbScale }] },
                    ]}
                  >
                    <Text style={styles.emptyEmoji}>💬</Text>
                  </Animated.View>
                  <Text style={styles.emptyText}>
                    {language === 'hinglish' ? 'Aaj kaisa feel ho raha hai?' : 'How are you feeling today?'}
                  </Text>
                  <Text style={styles.emptySubtext}>
                    {language === 'hinglish' ? 'Main sun raha hoon' : "I'm here to listen"}
                  </Text>
                </View>
              }
            />
          )}

          {isTyping && <TypingIndicator />}

          {/* Floating Glass Input Dock */}
          <Animated.View
            style={[
              styles.inputContainer,
              webInputContainerStyle as any,
              { borderColor: inputBorderColor },
            ]}
          >
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder={language === 'hinglish' ? 'Kuch bolo...' : 'what\'s on your mind...'}
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
            <Animated.View
              style={[
                styles.sendButtonWrapper,
                { transform: [{ scale: sendScale }] },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  !inputText.trim() && styles.sendButtonDisabled,
                  webSendGlowStyle as any,
                ]}
                onPress={handleSend}
                disabled={!inputText.trim() || isTyping}
              >
                <Text style={styles.sendButtonText}>↑</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.deepBackground,
  },
  safeArea: {
    flex: 1,
  },
  // Floating orbs
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orb1: {
    width: 400,
    height: 400,
    backgroundColor: '#5B8DEF',
    top: -100,
    left: -100,
  },
  orb2: {
    width: 350,
    height: 350,
    backgroundColor: '#5B8DEF',
    bottom: 100,
    right: -80,
  },
  orb3: {
    width: 500,
    height: 500,
    backgroundColor: '#5B8DEF',
    top: '40%' as any,
    left: '20%' as any,
  },
  // Glass header
  header: {
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  hamburger: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  hamburgerText: {
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    letterSpacing: 0.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  langToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  langToggleText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  chatArea: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: 8,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 12,
  },
  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  emptyOrb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(91,141,239,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(91,141,239,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textSoft,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSubtle,
    marginTop: 4,
  },
  // Floating glass input dock
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: 12,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: 'transparent',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  sendButtonWrapper: {
    marginLeft: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
});
