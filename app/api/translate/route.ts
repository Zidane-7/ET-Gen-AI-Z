import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const LANG_CODES: Record<string, string> = {
  Hindi: 'hi', Bengali: 'bn', Telugu: 'te', Marathi: 'mr', Tamil: 'ta',
  Gujarati: 'gu', Kannada: 'kn', Malayalam: 'ml', Odia: 'or', Punjabi: 'pa',
  Urdu: 'ur', Assamese: 'as', Maithili: 'mai', Nepali: 'ne', Sindhi: 'sd',
  Sanskrit: 'sa', Konkani: 'gom', Dogri: 'doi', Manipuri: 'mni-Mtei',
};

// Langbly fails silently on long text — keep chunks under 500 chars
const CHUNK_SIZE = 400;

function splitIntoChunks(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if ((current + s).length > CHUNK_SIZE && current) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length ? chunks : [text.slice(0, CHUNK_SIZE)];
}

async function translateOne(text: string, targetCode: string, langblyKey: string): Promise<string> {
  if (!text.trim()) return text;
  const chunks = splitIntoChunks(text);
  const translated: string[] = [];

  for (const chunk of chunks) {
    const res = await axios.post(
      'https://api.langbly.com/language/translate/v2',
      { q: chunk, target: targetCode },
      { headers: { 'Content-Type': 'application/json', 'X-API-Key': langblyKey }, timeout: 15000 }
    );
    const result = res.data?.data?.translations?.[0]?.translatedText;
    if (!result) throw new Error(`Langbly returned empty translation for chunk. Body: ${JSON.stringify(res.data)}`);
    translated.push(result);
  }

  return translated.join(' ');
}

async function humanizeAll(parts: string[], language: string): Promise<string[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return parts;

  const combined = parts.map((p, i) => `[PART${i + 1}]\n${p}`).join('\n\n');
  const prompt = `You are a professional ${language} news journalist. Below are ${parts.length} text parts, each marked [PART1], [PART2], etc. They are machine-translated into ${language}.

Rewrite each part so it sounds completely natural and human. Fix awkward phrasing. Keep all facts the same.
Return ONLY the rewritten parts in the same format: [PART1] ... [PART2] ... etc.

${combined}`;

  try {
    const res = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      { contents: [{ parts: [{ text: prompt }] }] },
      { headers: { 'Content-Type': 'application/json' }, timeout: 30000 }
    );
    const output: string = res.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return parts.map((original, i) => {
      const marker = `[PART${i + 1}]`;
      const nextMarker = `[PART${i + 2}]`;
      const start = output.indexOf(marker);
      if (start === -1) return original;
      const end = output.indexOf(nextMarker);
      const extracted = (end === -1 ? output.slice(start) : output.slice(start, end)).replace(marker, '').trim();
      return extracted || original;
    });
  } catch {
    return parts;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { title, description, body, language } = await req.json();
    if (!language) return NextResponse.json({ error: 'language required' }, { status: 400 });

    const langblyKey = process.env.LANGBLY_API_KEY;
    if (!langblyKey) return NextResponse.json({ error: 'LANGBLY_API_KEY not set' }, { status: 500 });

    const targetCode = LANG_CODES[language];
    if (!targetCode) return NextResponse.json({ error: `Unsupported language: ${language}` }, { status: 400 });

    // Translate in parallel — each one chunked internally
    const [rawTitle, rawDesc, rawBody] = await Promise.all([
      title ? translateOne(title, targetCode, langblyKey) : Promise.resolve(''),
      description ? translateOne(description, targetCode, langblyKey) : Promise.resolve(''),
      body ? translateOne(body.slice(0, 1200), targetCode, langblyKey) : Promise.resolve(''),
    ]);

    // Humanize all in one Gemini call
    const [transTitle, transDesc, transBody] = await humanizeAll([rawTitle, rawDesc, rawBody], language);

    return NextResponse.json({ title: transTitle, description: transDesc, body: transBody });
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      const detail = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      return NextResponse.json({ error: `Translation failed: ${detail}` }, { status: 500 });
    }
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Translation failed' }, { status: 500 });
  }
}
