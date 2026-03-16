const API_BASE = 'http://localhost:3001'; // Change to your LAN IP for physical device

export interface ChatResponse {
  reply: string;
  emotion: string;
  confidence: string;
  moodContext: string;
  preMessage?: string;
}

/**
 * Sends a message to the JustVent backend.
 */
export async function sendMessage(
  sessionId: string,
  message: string,
  language: string = 'english',
  userId: string = ''
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message, language, userId }),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  return response.json();
}
