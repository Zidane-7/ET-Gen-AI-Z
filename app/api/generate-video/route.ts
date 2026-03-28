import { NextRequest, NextResponse } from 'next/server';
import { generateVideoScript } from '@/lib/openrouter';

export async function POST(req: NextRequest) {
  try {
    const { title, content } = await req.json();
    if (!title) return NextResponse.json({ error: 'title required' }, { status: 400 });
    const script = await generateVideoScript(title, content);
    return NextResponse.json({ script, message: 'Video generation requires a video rendering service. Here is the script:' });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}
