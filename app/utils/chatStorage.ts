// Firestore chat storage service for JustVent
// Handles conversations and messages CRUD

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// --- Types ---

export interface Conversation {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  emotion: string;
  messageCount: number;
}

export interface StoredMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotion: string;
  timestamp: Date;
}

// --- Helpers ---

function conversationsRef(userId: string) {
  return collection(db, 'users', userId, 'conversations');
}

function messagesRef(userId: string, conversationId: string) {
  return collection(db, 'users', userId, 'conversations', conversationId, 'messages');
}

// --- Conversations ---

/**
 * Creates a new conversation with the first message as the title.
 * Returns the new conversation ID.
 */
export async function createConversation(
  userId: string,
  firstMessage: string
): Promise<string> {
  const title = firstMessage.length > 40
    ? firstMessage.substring(0, 40) + '...'
    : firstMessage;

  const docRef = await addDoc(conversationsRef(userId), {
    title,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    emotion: 'neutral',
    messageCount: 0,
  });

  return docRef.id;
}

/**
 * Retrieves all conversations for a user, ordered by updatedAt desc.
 */
export async function getConversations(userId: string): Promise<Conversation[]> {
  const q = query(conversationsRef(userId), orderBy('updatedAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(docSnap => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      title: data.title || 'Untitled',
      createdAt: data.createdAt instanceof Timestamp
        ? data.createdAt.toDate()
        : new Date(),
      updatedAt: data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate()
        : new Date(),
      emotion: data.emotion || 'neutral',
      messageCount: data.messageCount || 0,
    };
  });
}

/**
 * Updates conversation metadata (updatedAt, emotion, messageCount).
 */
export async function updateConversationMeta(
  userId: string,
  conversationId: string,
  data: { emotion?: string; messageCount?: number }
): Promise<void> {
  const docRef = doc(db, 'users', userId, 'conversations', conversationId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a conversation and all its messages.
 */
export async function deleteConversation(
  userId: string,
  conversationId: string
): Promise<void> {
  // Delete all messages first
  const msgsSnapshot = await getDocs(messagesRef(userId, conversationId));
  const deletePromises = msgsSnapshot.docs.map(msgDoc => deleteDoc(msgDoc.ref));
  await Promise.all(deletePromises);

  // Delete the conversation document
  const convRef = doc(db, 'users', userId, 'conversations', conversationId);
  await deleteDoc(convRef);
}

// --- Messages ---

/**
 * Adds a message to a conversation.
 */
export async function addMessage(
  userId: string,
  conversationId: string,
  message: { role: 'user' | 'assistant'; content: string; emotion: string }
): Promise<void> {
  await addDoc(messagesRef(userId, conversationId), {
    role: message.role,
    content: message.content,
    emotion: message.emotion || 'neutral',
    timestamp: serverTimestamp(),
  });
}

/**
 * Retrieves all messages for a conversation, ordered by timestamp asc.
 */
export async function getMessages(
  userId: string,
  conversationId: string
): Promise<StoredMessage[]> {
  const q = query(messagesRef(userId, conversationId), orderBy('timestamp', 'asc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(docSnap => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      role: data.role,
      content: data.content,
      emotion: data.emotion || 'neutral',
      timestamp: data.timestamp instanceof Timestamp
        ? data.timestamp.toDate()
        : new Date(),
    };
  });
}
