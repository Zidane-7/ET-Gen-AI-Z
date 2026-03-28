import { NextRequest, NextResponse } from 'next/server';
import { askAboutArticle } from '@/lib/openrouter';

export async function POST(req: NextRequest) {
  try {
    const { title, content, question } = await req.json();
    if (!title || !question) return NextResponse.json({ error: 'title and question required' }, { status: 400 });
    const answer = await askAboutArticle(title, content, question);
    return NextResponse.json({ answer });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}
