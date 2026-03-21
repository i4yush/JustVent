/**
 * userProfile.js
 * Manages persistent user profiles in Firestore via the Admin SDK.
 * Tracks emotion history, preferred language, and total conversation count.
 */

const { getFirestore, FieldValue } = require('firebase-admin/firestore');

/**
 * Fetches the profile for a user.
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
async function getUserProfile(userId) {
  if (!userId) return null;
  try {
    const db = getFirestore();
    const doc = await db.collection('userProfiles').doc(userId).get();
    return doc.exists ? doc.data() : null;
  } catch (err) {
    console.error('getUserProfile error:', err.message);
    return null;
  }
}

/**
 * Updates the user profile after a conversation turn.
 * Uses Firestore atomic increments so concurrent updates are safe.
 * @param {string} userId
 * @param {{ emotion: string, language: string }} data
 */
async function updateUserProfile(userId, { emotion, language }) {
  if (!userId) return;
  try {
    const db = getFirestore();
    const ref = db.collection('userProfiles').doc(userId);

    const update = {
      totalTurns: FieldValue.increment(1),
      updatedAt: new Date().toISOString(),
    };

    // Increment emotion counter
    if (emotion) {
      update[`emotions.${emotion}`] = FieldValue.increment(1);
    }

    // Track language usage
    if (language) {
      update[`languages.${language}`] = FieldValue.increment(1);
    }

    await ref.set(update, { merge: true });
  } catch (err) {
    console.error('updateUserProfile error:', err.message);
  }
}

/**
 * Builds a short natural-language summary of the user profile for the system prompt.
 * @param {object|null} profile
 * @returns {string|null}
 */
function buildProfileContext(profile) {
  if (!profile) return null;

  const lines = [];

  // Top emotions
  if (profile.emotions) {
    const sorted = Object.entries(profile.emotions)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([e]) => e);
    if (sorted.length > 0) {
      lines.push(`- Often feels: ${sorted.join(', ')}`);
    }
  }

  // Preferred language
  if (profile.languages) {
    const preferred = Object.entries(profile.languages)
      .sort(([, a], [, b]) => b - a)[0]?.[0];
    if (preferred) {
      lines.push(`- Prefers: ${preferred}`);
    }
  }

  // Total turns as engagement signal
  if (profile.totalTurns > 0) {
    lines.push(`- Messages so far: ${profile.totalTurns}`);
  }

  if (lines.length === 0) return null;

  return `USER PROFILE (from past conversations):\n${lines.join('\n')}`;
}

module.exports = { getUserProfile, updateUserProfile, buildProfileContext };
