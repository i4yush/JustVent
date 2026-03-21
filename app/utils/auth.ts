import { Platform } from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
} from 'firebase/auth';
import { auth } from './firebase';

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

// We only configure the native GoogleSignin module if not on Web.
if (Platform.OS !== 'web') {
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
  });
}

// Dummy hook to prevent breaking LoginScreen if it still tries to import useGoogleAuth
export function useGoogleAuth() {
  return [true, null, () => {}] as const; 
}

/**
 * Native Google Sign In
 */
export async function handleGoogleSignIn(): Promise<User> {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  
  // The structure changed slightly in newer versions, but wait, usually it is signIn() -> User object.
  // We use data.idToken for standard v11+
  const idToken = response.data?.idToken || (response as any).idToken;
  
  if (!idToken) {
    throw new Error('No ID token found from Google Auth');
  }

  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  return result.user;
}

/**
 * Signs out the current user.
 */
export async function signOutUser(): Promise<void> {
  if (Platform.OS !== 'web') {
    try {
      await GoogleSignin.signOut();
    } catch (e) {
      console.log("Not signed in natively");
    }
  }
  await firebaseSignOut(auth);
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
