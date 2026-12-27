const HttpError = require('./httpError');

async function askAI(messages) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new HttpError(503, 'Chatbot belum dikonfigurasi (OPENROUTER_API_KEY)');

  let response;
  let body;
  try {
    response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openrouter/free',
        messages,
        temperature: 0.2,
        max_tokens: 1000,
      }),
      signal: AbortSignal.timeout(30000),
    });
    body = await response.json();
  } catch (error) {
    console.error('OpenRouter:', error.message);
    throw new HttpError(502, 'Layanan AI tidak merespons, coba lagi');
  }

  const reply = body?.choices?.[0]?.message?.content;
  if (!response.ok || !reply) {
    console.error('OpenRouter:', response.status, body?.error?.message);
    if (response.status === 429) throw new HttpError(429, 'Batas pemakaian AI tercapai, coba lagi nanti');
    throw new HttpError(502, 'Layanan AI sedang bermasalah, coba lagi');
  }
  return reply.trim();
}

module.exports = askAI;
