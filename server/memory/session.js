/** @type {Map<string, { sessionId: string, turns: Array<{ role: string, content: string, emotion: string, timestamp: string }>, moodState: object }>} */
const sessions = new Map();

/**
 * Gets a session by ID, creating a new one if it doesn't exist.
 * @param {string} sessionId
 * @returns {{ sessionId: string, turns: Array, moodState: object }}
 */
function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      turns: [],
      moodState: {
        currentMood: 'neutral',
        moodHistory: [],
        intensity: 0,
        turnsInCurrentMood: 0
      }
    });
  }
  return sessions.get(sessionId);
}

/**
 * Appends a turn to the session, trimming to the last 10 turns.
 * @param {string} sessionId
 * @param {{ role: string, content: string, emotion: string, timestamp: string }} turn
 */
function addTurn(sessionId, turn) {
  const session = getSession(sessionId);
  session.turns.push(turn);
  if (session.turns.length > 10) {
    session.turns = session.turns.slice(-10);
  }
}

/**
 * Returns the last N turns for the session.
 * @param {string} sessionId
 * @param {number} n
 * @returns {Array}
 */
function getLastNTurns(sessionId, n) {
  const session = getSession(sessionId);
  return session.turns.slice(-n);
}

/**
 * Deletes a session from the map.
 * @param {string} sessionId
 */
function clearSession(sessionId) {
  sessions.delete(sessionId);
}

module.exports = { getSession, addTurn, getLastNTurns, clearSession };
