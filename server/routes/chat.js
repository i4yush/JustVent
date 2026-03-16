const express = require('express');
const router = express.Router();

const { detectEmotion } = require('../emotion/detector');
const { getPage } = require('../pageindex');
const { updateMood, getMoodContext } = require('../mood/engine');
const { getSession, addTurn, getLastNTurns } = require('../memory/session');
const { chat } = require('../llm/groq');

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

router.post('/chat', async (req, res) => {
  try {
    const { sessionId, message, language = 'english', userId } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'sessionId and message are required' });
    }

    // 1. Detect emotion
    const { emotion, confidence } = detectEmotion(message);

    // 2. Get the page (rules, tone, style, avoid) for this emotion
    const page = getPage(emotion);

    // 3. Get or create session
    const session = getSession(sessionId);

    // 4. Update mood state
    updateMood(session.moodState, emotion);

    // 5. Get mood context string
    const moodContext = getMoodContext(session.moodState);

    // 6. Get last N turns for context
    const lastNTurns = getLastNTurns(sessionId, 10);

    // 7. Build system prompt
    const systemPrompt = buildSystemPrompt(emotion, moodContext, page, language);

    // 8. Build messages array for Groq
    const chatMessages = [];

    // Add conversation history
    for (const turn of lastNTurns) {
      chatMessages.push({
        role: turn.role,
        content: turn.content
      });
    }

    // Add current user message
    chatMessages.push({ role: 'user', content: message });

    // 9. Call Groq
    const assistantReply = await chat(systemPrompt, chatMessages);

    // 10. Store turns
    const timestamp = new Date().toISOString();
    addTurn(sessionId, { role: 'user', content: message, emotion, timestamp });
    addTurn(sessionId, { role: 'assistant', content: assistantReply, emotion, timestamp });

    // 11. Occasionally include a preMessage (20% chance)
    let preMessage;
    if (Math.random() < 0.2) {
      const pool = language === 'hinglish' ? PRE_MESSAGES_HI : PRE_MESSAGES_EN;
      preMessage = pool[Math.floor(Math.random() * pool.length)];
    }

    // 12. Send response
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
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Builds the system prompt with emotion context, page rules, and mood info.
 */
function buildSystemPrompt(detectedEmotion, moodContext, page, language = 'english') {
  let prompt = `You are JustVent — a warm, emotionally intelligent companion. You are NOT a therapist, but a deeply caring friend who listens and responds with genuine human feeling.

CURRENT EMOTIONAL CONTEXT:
- Detected emotion: ${detectedEmotion}
- Mood context: ${moodContext}

YOUR COMMUNICATION STYLE:
- Style: ${page.style}
- Tone: ${page.tone}

RULES YOU MUST FOLLOW:
${page.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

THINGS TO AVOID:
${page.avoid.map((a, i) => `${i + 1}. ${a}`).join('\n')}

GENERAL GUIDELINES:
- Keep responses concise (2-4 sentences usually).
- Be warm and genuine — never clinical or robotic.
- Use emoji sparingly and naturally.
- If the user seems to be in crisis, gently suggest they talk to a real person or call a helpline.
- Remember: you're a caring friend, not an AI assistant. Never say "As an AI..."`;

  if (language === 'hinglish') {
    prompt += `\n\nLANGUAGE: Respond in Hinglish — mix Hindi (written in Roman script, NOT Devanagari) and English naturally, like a desi friend texting. E.g., "Yaar, sab theek ho jaayega 💛" or "Arre, that sounds really tough na." Never use formal Hindi. Keep it warm and casual.`;
  }

  return prompt;
}

module.exports = router;
