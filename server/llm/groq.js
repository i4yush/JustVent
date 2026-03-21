const Groq = require('groq-sdk');

const FALLBACK_REPLY = "Hey, I'm having a little moment right now. Give me a sec 🫧";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const model = process.env.GROQ_MODEL || 'mixtral-8x7b-32768';

/**
 * Sends a chat completion request to Groq.
 * @param {string} systemPrompt - The system prompt string
 * @param {Array<{ role: string, content: string }>} messages - Conversation messages
 * @returns {Promise<string>} The assistant's reply text
 */
async function chat(systemPrompt, messages) {
  try {
    const fullMessages = [
      { role: 'system', content: systemPrompt },
      ...messages,
    ];

    console.log("GROQ PAYLOAD FULL MESSAGES:", JSON.stringify(fullMessages));

    const completion = await groq.chat.completions.create({
      model,
      messages: fullMessages,
      temperature: 0.7,
      max_tokens: 512,
    });

    return completion.choices?.[0]?.message?.content || FALLBACK_REPLY;
  } catch (err) {
    console.error('Groq API error:', err.message || err);
    return FALLBACK_REPLY;
  }
}

module.exports = { chat };
