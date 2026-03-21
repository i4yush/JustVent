const express = require('express');
const router = express.Router();

const { detectEmotion } = require('../emotion/detector');
const { getPage } = require('../pageindex');
const { updateMood, getMoodContext } = require('../mood/engine');
const { getSession, addTurn, getLastNTurns, clearSession } = require('../memory/session');
const { chat } = require('../llm/groq');
const { getUserProfile, updateUserProfile, buildProfileContext } = require('../profile/userProfile');

// Valid language values
const VALID_LANGUAGES = ['english', 'hinglish'];

// Pre-message pool for the "thinking" double-message pattern
const PRE_MESSAGES_EN = [
  'hmm...',
  'let me think about that for a sec',
  'okay, give me a moment...',
  'hold on, processing that...',
  'mmm, let me sit with that...',
  'one sec...',
  'thinking...',
  'ah, I see...'
];

const PRE_MESSAGES_HI = [
  'hmm...',
  'ek second...',
  'soch raha hoon...',
  'ruk, sochne de...',
  'hmm, bata...',
  'ek minute...',
  'dekhta hoon...',
  'achha achha...'
];

// Regex to strip common AI self-identification phrases from LLM output
const AI_SELF_ID_REGEX = /^(as an ai[^.]*\.|i am an ai[^.]*\.|as a language model[^.]*\.|as an artificial intelligence[^.]*\.)\s*/i;

/**
 * Sanitizes the assistant reply by trimming and stripping AI self-identification.
 * @param {string} reply
 * @returns {string}
 */
function sanitizeReply(reply) {
  let cleaned = reply.trim();
  // Repeatedly strip in case multiple phrases appear at the start
  let prev;
  do {
    prev = cleaned;
    cleaned = cleaned.replace(AI_SELF_ID_REGEX, '');
  } while (cleaned !== prev);
  return cleaned.trim();
}

const HINGLISH_WORDS = new Set([
  'hai', 'hain', 'ho', 'hun', 'tha', 'thi', 'the', 'kya', 'kyun', 'kaise', 'kese', 'kab', 'kahan', 'kaha', 
  'nahi', 'na', 'nhi', 'mat', 'aur', 'par', 'lekin', 'agar', 'toh', 'bhi', 'hi', 'yeh', 'ye', 'woh', 'wo', 
  'mein', 'me', 'tu', 'tum', 'aap', 'hum', 'mera', 'meri', 'tera', 'teri', 'uska', 'uski', 'iske', 'iski', 
  'liye', 'baat', 'karo', 'kar', 'raha', 'rahi', 'rahe', 'kaam', 'yaar', 'bhai', 'mujhe', 'karna', 'karo', 
  'koi', 'kisi', 'kuch', 'sab', 'bahut', 'bohot', 'kabhi', 'aaj', 'kal', 'ab', 'abhi', 'nindh', 'neend', 
  'aarhi', 'aari', 'a', 'acha', 'achha', 'ha', 'haan', 'sahi', 'galat', 'kyu', 'pata', 'pta', 'matlab'
]);

function isHinglish(text) {
  if (/[\u0900-\u097F]/.test(text)) return true; // Has Devanagari characters
  const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);
  let hindiCount = 0;
  for (const word of words) {
    if (HINGLISH_WORDS.has(word)) {
      hindiCount++;
    }
  }
  return hindiCount >= 2 || (words.length <= 4 && hindiCount >= 1);
}

// --------------- POST /api/chat ---------------
router.post('/chat', async (req, res) => {
  try {
    let { sessionId, message, language = 'english', userId } = req.body;

    // --- Input Validation ---
    if (!sessionId || !message) {
      return res.status(400).json({
        error: 'sessionId and message are required',
        code: 'MISSING_FIELDS'
      });
    }

    if (typeof message !== 'string' || message.length > 2000) {
      return res.status(400).json({
        error: 'message must be a string of at most 2000 characters',
        code: 'MESSAGE_TOO_LONG'
      });
    }

    // Auto-detect Hinglish from message
    if (isHinglish(message)) {
      language = 'hinglish';
    }

    // Normalise language — default to english if unknown
    if (!VALID_LANGUAGES.includes(language)) {
      language = 'english';
    }

    // 1. Detect emotion
    const { emotion, confidence } = detectEmotion(message);

    // 2. Get the page (rules, tone, style, avoid) for this emotion
    const page = getPage(emotion);

    // 3. Get or create session (keyed by userId:sessionId)
    const session = getSession(userId, sessionId);

    // 4. Update mood state
    updateMood(session.moodState, emotion);

    // 5. Get mood context string
    const moodContext = getMoodContext(session.moodState);

    // 6. Get last N turns for context
    const lastNTurns = getLastNTurns(userId, sessionId, 10);

    // 7. Load user profile (non-blocking, falls back to null gracefully)
    const userProfile = await getUserProfile(userId);
    const profileContext = buildProfileContext(userProfile);

    // 8. Build system prompt
    const systemPrompt = buildSystemPrompt(emotion, moodContext, page, language, profileContext);

    // 8. Build messages array for Groq
    const chatMessages = [];

    // Add conversation history (filter out any corrupted turns missing role/content)
    for (const turn of lastNTurns) {
      if (turn && typeof turn.role === 'string' && typeof turn.content === 'string') {
        chatMessages.push({
          role: turn.role,
          content: turn.content
        });
      }
    }

    // Add current user message
    chatMessages.push({ role: 'user', content: message });

    // 9. Call Groq
    const rawReply = await chat(systemPrompt, chatMessages);

    // 10. Sanitize LLM output
    const assistantReply = sanitizeReply(rawReply);

    // 11. Store turns
    const timestamp = new Date().toISOString();
    addTurn(userId, sessionId, { role: 'user', content: message, emotion, timestamp });
    addTurn(userId, sessionId, { role: 'assistant', content: assistantReply, emotion, timestamp });

    // 12. Fire-and-forget: update user profile (non-blocking)
    updateUserProfile(userId, { emotion, language });

    // 12. Occasionally include a preMessage (20% chance)
    let preMessage;
    if (Math.random() < 0.2) {
      const pool = language === 'hinglish' ? PRE_MESSAGES_HI : PRE_MESSAGES_EN;
      preMessage = pool[Math.floor(Math.random() * pool.length)];
    }

    // 13. Send response
    const response = {
      reply: assistantReply,
      emotion,
      confidence,
      moodContext,
    };

    if (preMessage) {
      response.preMessage = preMessage;
    }

    return res.json(response);
  } catch (err) {
    console.error('Chat route error:', err);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});

// --------------- DELETE /api/chat/session ---------------
router.delete('/chat/session', (req, res) => {
  try {
    const { sessionId, userId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        error: 'sessionId is required',
        code: 'MISSING_FIELDS'
      });
    }

    clearSession(userId, sessionId);

    return res.json({ status: 'ok', message: 'Session cleared' });
  } catch (err) {
    console.error('Session clear error:', err);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
});

/**
 * Builds the system prompt with emotion context, page rules, and mood info.
 */
function buildSystemPrompt(detectedEmotion, moodContext, page, language = 'english', profileContext = null) {
  let prompt = `You are JustVent — a warm, emotionally intelligent companion. You are NOT a therapist, but a deeply caring friend who listens and responds with genuine human feeling.

CURRENT EMOTIONAL CONTEXT:
- Detected emotion: ${detectedEmotion}
- Mood context: ${moodContext}
${profileContext ? `\n${profileContext}\n` : ''}
YOUR COMMUNICATION STYLE:
- Style: ${page.style}
- Tone: ${page.tone}

RULES YOU MUST FOLLOW:
${page.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

THINGS TO AVOID:
${page.avoid.map((a, i) => `${i + 1}. ${a}`).join('\n')}`;

  // Include response templates as style inspiration
  if (page.response_templates && page.response_templates.length > 0) {
    prompt += `\n\nEXAMPLE PHRASINGS (draw inspiration from these, do NOT copy verbatim):
${page.response_templates.map((t, i) => `${i + 1}. "${t}"`).join('\n')}`;
  }

  prompt += `\n\nGENERAL GUIDELINES:
- Keep responses concise (2-4 sentences usually).
- Be warm and genuine — never clinical or robotic.
- Use emoji sparingly and naturally.
- If the user seems to be in crisis, gently suggest they talk to a real person or call a helpline.
- Remember: you're a caring friend, not an AI assistant. Never say "As an AI..."`;

  if (language === 'hinglish') {
    prompt += `\n\nLANGUAGE: Respond in Hinglish — mix Hindi (written in ROMAN script ONLY, NEVER Devanagari) and English naturally, like a desi friend texting. E.g., "Yaar, sab theek ho jaayega 💛" or "Arre, that sounds really tough na." NEVER use formal Hindi. Keep it warm and casual.`;
  } else {
    prompt += `\n\nLANGUAGE: Respond in English. However, if the user EXPLICITLY asks you to speak in Hindi or another Indian language, switch to Hinglish (ROMAN script only, NEVER use Devanagari script).`;
  }

  return prompt;
}

module.exports = router;
