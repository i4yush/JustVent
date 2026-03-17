import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { User } from 'firebase/auth';
import { onAuthStateChanged } from './utils/auth';
import LoginScreen from './screens/LoginScreen';
import ChatScreen from './screens/ChatScreen';
import ConversationDrawer from './components/ConversationDrawer';
import { signOutUser } from './utils/auth';
import { getConversations, deleteConversation, Conversation } from './utils/chatStorage';
import { ThemeProvider, useTheme } from './theme/ThemeContext';

type AuthState = 'loading' | 'unauthenticated' | 'authenticated';

function AppContent() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [chatKey, setChatKey] = useState(0);
  const { theme } = useTheme();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setAuthState('authenticated');
        loadConversations(firebaseUser.uid);
      } else {
        setUser(null);
        setAuthState('unauthenticated');
        setConversations([]);
        setActiveConversationId(null);
      }
    });
    return unsubscribe;
  }, []);

  const loadConversations = async (userId: string) => {
    try {
      const convs = await getConversations(userId);
      setConversations(convs);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    setChatKey(prev => prev + 1);
    setDrawerVisible(false);
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setChatKey(prev => prev + 1);
    setDrawerVisible(false);
  };

  const handleConversationCreated = (newId: string) => {
    setActiveConversationId(newId);
    if (user) loadConversations(user.uid);
  };

  const handleDeleteConversation = async (id: string) => {
    if (!user) return;
    try {
      await deleteConversation(user.uid, id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setChatKey(prev => prev + 1);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleConversationUpdated = () => {
    if (user) loadConversations(user.uid);
  };

  if (authState === 'loading') {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundColors[0] || '#0D0D1A' }]}>
        <ActivityIndicator size="large" color={theme.accentPrimary} />
      </View>
    );
  }

  if (authState === 'unauthenticated') {
    return (
      <SafeAreaProvider>
        <LoginScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ChatScreen
        key={chatKey}
        user={user!}
        conversationId={activeConversationId}
        onOpenDrawer={() => setDrawerVisible(true)}
        onNewChat={handleNewChat}
        onConversationCreated={handleConversationCreated}
        onConversationUpdated={handleConversationUpdated}
      />
      <ConversationDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onSignOut={handleSignOut}
        user={user!}
      />
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
