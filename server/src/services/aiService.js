const fetch = require('node-fetch');

/**
 * AI Service — a thin, provider-agnostic wrapper.
 *
 * Why isolate this in its own module instead of calling fetch() from controllers:
 * - Single place to swap providers (Anthropic <-> OpenAI) via env var, with zero
 *   changes to controllers/business logic.
 * - Single place to enforce timeouts, retries, and context-window trimming.
 * - Keeps API keys and provider-specific payload shapes out of route handlers.
 */

const PROVIDER = process.env.AI_PROVIDER || 'anthropic';
const REQUEST_TIMEOUT_MS = 15000;
const MAX_HISTORY_MESSAGES = 20; // caps both cost and context-window size per call

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

async function callAnthropic(systemPrompt, messages) {
  const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
      max_tokens: 800,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.content.map((block) => block.text || '').join('\n');
}

async function callOpenAI(systemPrompt, messages) {
  const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      max_tokens: 800,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

async function complete(systemPrompt, messages) {
  const trimmed = messages.slice(-MAX_HISTORY_MESSAGES);
  if (PROVIDER === 'openai') return callOpenAI(systemPrompt, trimmed);
  return callAnthropic(systemPrompt, trimmed);
}

/**
 * Generates a natural-language explanation for why a set of career paths
 * were recommended, grounded in the student's actual profile data.
 */
async function explainRecommendations(profile, rankedCareers) {
  const systemPrompt = `You are an experienced, encouraging career counselor talking to a student.
Given their profile and a pre-computed ranked list of matching careers, write a short,
personalized explanation (3-5 sentences) of why these paths fit them. Be specific about
which of their skills/interests map to which career. Do not invent skills they don't have.
Keep it warm but concise, no headers or bullet lists.`;

  const userMessage = `Student profile:
- Skills: ${profile.skills.map((s) => `${s.name} (${s.proficiency})`).join(', ') || 'none listed'}
- Interests: ${profile.interests.join(', ') || 'none listed'}
- Academic background: ${profile.academicBackground?.degree || 'n/a'} in ${
    profile.academicBackground?.fieldOfStudy || 'n/a'
  }

Top matched careers (already ranked by our scoring engine):
${rankedCareers.map((c, i) => `${i + 1}. ${c.title} (match score: ${c.score}/100)`).join('\n')}

Write the personalized explanation now.`;

  return complete(systemPrompt, [{ role: 'user', content: userMessage }]);
}

/**
 * Generates a chatbot reply for the career-counseling conversation.
 */
async function chatReply(history, profileContext) {
  const systemPrompt = `You are a supportive, knowledgeable career counselor chatbot for students.
Use the student's profile context below when relevant, but focus on answering their actual question.
Be concrete and actionable. Keep responses conversational, under 150 words unless the student
asks for something detailed like a study plan.

Student context: ${profileContext || 'No profile on file yet.'}`;

  return complete(systemPrompt, history);
}

module.exports = { explainRecommendations, chatReply };
