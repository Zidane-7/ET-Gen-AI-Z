import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// eleven_multilingual_v2 supports Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam etc.
const VOICE_ID = 'pNInz6obpgDQGcFmaJgB'; // Adam — neutral, clear, works well across languages
const MODEL_ID = 'eleven_multilingual_v2';

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text) return NextResponse.json({ error: 'text required' }, { status: 400 });

    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) return NextResponse.json({ error: 'ELEVENLABS_API_KEY not set' }, { status: 500 });

    const res = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        text: text.slice(0, 5000), // ElevenLabs free tier limit
        model_id: MODEL_ID,
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      },
      {
        headers: {
          'xi-api-key': key,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg',
        },
        responseType: 'arraybuffer',
        timeout: 30000,
      }
    );

    return new NextResponse(res.data, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(res.data.byteLength),
      },
    });
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      const detail = err.response?.data ? Buffer.from(err.response.data).toString() : err.message;
      return NextResponse.json({ error: `TTS failed: ${detail}` }, { status: 500 });
    }
    return NextResponse.json({ error: err instanceof Error ? err.message : 'TTS failed' }, { status: 500 });
  }
}
