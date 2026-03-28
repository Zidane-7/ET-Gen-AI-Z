import axios from 'axios';

const BASE_URL = 'https://openrouter.ai/api/v1';
const MODELS = [
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'google/gemma-3-27b-it:free',
];

async function chat(messages: { role: string; content: string }[], modelIndex = 0): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY not set');
  const model = MODELS[modelIndex] || MODELS[0];
  try {
    const res = await axios.post(`${BASE_URL}/chat/completions`,
      { model, messages },
      { headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'http://localhost:3000', 'X-Title': 'ET Explorer' }, timeout: 30000 }
    );
    return res.data.choices?.[0]?.message?.content || '';
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if ((status === 404 || status === 429) && modelIndex < MODELS.length - 1) return chat(messages, modelIndex + 1);
      throw new Error(`AI error (${status}): ${err.response?.data?.error?.message || err.message}`);
    }
    throw err;
  }
}

export async function summarizeArticle(title: string, content: string) {
  const prompt = `You are a financial news analyst. Given this article, provide:
1. THREE bullet point summary (start each with "•")
2. THREE key points (start each with "-")
3. ONE "Why it matters" paragraph (start with "WHY:")

Article Title: ${title}
Content: ${content.slice(0, 2000)}

Respond in this exact format:
• bullet 1
• bullet 2
• bullet 3
- key point 1
- key point 2
- key point 3
WHY: explanation here`;
  const response = await chat([{ role: 'user', content: prompt }]);
  const lines = response.split('\n').map(l => l.trim()).filter(Boolean);
  return {
    bullets: lines.filter(l => l.startsWith('•')).map(l => l.replace('•', '').trim()),
    keyPoints: lines.filter(l => l.startsWith('-')).map(l => l.replace('-', '').trim()),
    whyItMatters: (lines.find(l => l.startsWith('WHY:')) || '').replace('WHY:', '').trim(),
  };
}

export async function askAboutArticle(title: string, content: string, question: string): Promise<string> {
  return chat([{ role: 'user', content: `Article: ${title}\nContent: ${content.slice(0, 2000)}\nQuestion: ${question}\nAnswer in 2-3 sentences.` }]);
}

export async function generateVideoScript(title: string, content: string): Promise<string> {
  return chat([{ role: 'user', content: `Create a 60-second news anchor script for:\nTitle: ${title}\nContent: ${content.slice(0, 1500)}\nProvide only the script, no stage directions.` }]);
}
