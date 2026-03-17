// Authentication utilities for JustVent
// Uses expo-auth-session for Google OAuth + Firebase Auth

import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
} from 'firebase/auth';
import { auth } from './firebase';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

// Required for Expo web browser auth redirect
WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

/**
 * Hook config for Google Auth request.
 * Call this at the top level of a component:
 *   const [request, response, promptAsync] = useGoogleAuth();
 */
export function useGoogleAuth() {
  return Google.useAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    responseType: 'id_token',
    // For Android standalone builds, also add:
    // androidClientId: 'YOUR_ANDROID_CLIENT_ID',
    // For iOS standalone builds, also add:
    // iosClientId: 'YOUR_IOS_CLIENT_ID',
  });
}

/**
 * Exchanges the Google auth response for a Firebase credential and signs in.
 */
export async function handleGoogleSignIn(idToken: string): Promise<User> {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return result.user;
}

/**
 * Signs out the current user.
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Returns the currently signed-in user, or null.
 */
export function getCurrentUser(): User | null {
  return auth.currentUser;
}

/**
 * Re-export onAuthStateChanged for convenience.
 */
export const onAuthStateChanged = (callback: (user: User | null) => void) => {
  return firebaseOnAuthStateChanged(auth, callback);
};
