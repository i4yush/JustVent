import {
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from './firebase';

/**
 * Handle Web Google Sign In using a Popup
 */
export async function handleGoogleSignIn(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

/**
 * Signs out the current user.
 */
export async function signOutUser(): Promise<void> {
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

// Dummy hook for compatibility
export function useGoogleAuth() {
  return [true, null, () => {}] as const; 
}
