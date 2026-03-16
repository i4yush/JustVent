// Significant mood shifts — transitions that represent a big emotional change
const SIGNIFICANT_SHIFTS = new Set([
  'sadness->joy',
  'joy->sadness',
  'anger->joy',
  'joy->anger',
  'anxiety->joy',
  'sadness->anger',
  'anger->sadness'
]);

/**
 * Updates the mood state based on a new detected emotion.
 * Mutates the moodState object in-place.
 * @param {object} moodState
 * @param {string} newEmotion
 * @returns {object} the updated moodState
 */
function updateMood(moodState, newEmotion) {
  // Append to mood history, keep only last 5
  moodState.moodHistory.push(newEmotion);
  if (moodState.moodHistory.length > 5) {
    moodState.moodHistory = moodState.moodHistory.slice(-5);
  }

  if (newEmotion === moodState.currentMood) {
    // Same mood continues
    moodState.turnsInCurrentMood++;
    if (moodState.turnsInCurrentMood >= 3) {
      moodState.intensity = Math.min(moodState.intensity + 0.15, 1.0);
    }
  } else {
    // Mood shift
    const shiftKey = `${moodState.currentMood}->${newEmotion}`;
    if (SIGNIFICANT_SHIFTS.has(shiftKey)) {
      moodState._lastShift = shiftKey;
    }
    moodState.turnsInCurrentMood = 1;
  }

  // Neutral decays intensity
  if (newEmotion === 'neutral') {
    moodState.intensity = Math.max(moodState.intensity - 0.1, 0);
  }

  moodState.currentMood = newEmotion;
  return moodState;
}

/**
 * Returns a human-readable string describing the current mood context.
 * @param {object} moodState
 * @returns {string}
 */
function getMoodContext(moodState) {
  const { currentMood, turnsInCurrentMood, intensity, _lastShift } = moodState;

  let intensityLabel;
  if (intensity > 0.7) {
    intensityLabel = 'high';
  } else if (intensity >= 0.4) {
    intensityLabel = 'medium';
  } else {
    intensityLabel = 'low';
  }

  let context = `User has been feeling ${currentMood} for ${turnsInCurrentMood} turn${turnsInCurrentMood !== 1 ? 's' : ''}, ${intensityLabel} intensity`;

  if (_lastShift) {
    context += ` (recent mood shift: ${_lastShift})`;
  }

  return context;
}

module.exports = { updateMood, getMoodContext };
