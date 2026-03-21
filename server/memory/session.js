/** @type {Map<string, { sessionKey: string, turns: Array<{ role: string, content: string, emotion: string, timestamp: string }>, moodState: object }>} */
const sessions = new Map();

/**
 * Builds a composite session key from userId and sessionId.
 * @param {string} userId
 * @param {string} sessionId
 * @returns {string}
 */
function buildKey(userId, sessionId) {
  return userId ? `${userId}:${sessionId}` : sessionId;
}

/**
 * Gets a session by composite key, creating a new one if it doesn't exist.
 * @param {string} userId
 * @param {string} sessionId
 * @returns {{ sessionKey: string, turns: Array, moodState: object }}
 */
function getSession(userId, sessionId) {
  const key = buildKey(userId, sessionId);
  if (!sessions.has(key)) {
    sessions.set(key, {
      sessionKey: key,
      turns: [],
      moodState: {
        currentMood: 'neutral',
        moodHistory: [],
        intensity: 0,
        turnsInCurrentMood: 0
      }
    });
  }
  return sessions.get(key);
}

/**
 * Appends a turn to the session, trimming to the last 10 turns.
 * @param {string} userId
 * @param {string} sessionId
 * @param {{ role: string, content: string, emotion: string, timestamp: string }} turn
 */
function addTurn(userId, sessionId, turn) {
  const session = getSession(userId, sessionId);
  session.turns.push(turn);
  if (session.turns.length > 10) {
    session.turns = session.turns.slice(-10);
  }
}

/**
 * Returns the last N turns for the session.
 * @param {string} userId
 * @param {string} sessionId
 * @param {number} n
 * @returns {Array}
 */
function getLastNTurns(userId, sessionId, n) {
  const session = getSession(userId, sessionId);
  return session.turns.slice(-n);
}

/**
 * Deletes a session from the map.
 * @param {string} userId
 * @param {string} sessionId
 */
function clearSession(userId, sessionId) {
  const key = buildKey(userId, sessionId);
  sessions.delete(key);
}

module.exports = { getSession, addTurn, getLastNTurns, clearSession };
