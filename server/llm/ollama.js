const FALLBACK_REPLY = "Hey, I'm having a little moment right now. Can you give me a second? 🌿";

/**
 * Calls the local Ollama instance with the given messages array.
 * @param {Array<{ role: string, content: string }>} messages
 * @returns {Promise<string>} The assistant's reply text
 */
async function callOllama(messages) {
  try {
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'mistral',
        messages,
        stream: false
      })
    });

    if (!response.ok) {
      console.error(`Ollama returned status ${response.status}`);
      return FALLBACK_REPLY;
    }

    const data = await response.json();
    return data.message?.content || FALLBACK_REPLY;
  } catch (err) {
    console.error('Ollama connection error:', err.message);
    return FALLBACK_REPLY;
  }
}

module.exports = { callOllama };
