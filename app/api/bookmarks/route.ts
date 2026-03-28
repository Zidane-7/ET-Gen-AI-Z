import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const bookmarks = db.prepare('SELECT * FROM bookmarks ORDER BY created_at DESC').all();
    return NextResponse.json({ bookmarks });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const article = await req.json();
    db.prepare('INSERT OR REPLACE INTO bookmarks (id, title, url, image, source, category, published_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(article.id, article.title, article.url, article.image || '', article.source?.name || '', article.category || '', article.publishedAt || '');
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = getDb();
    const { id } = await req.json();
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}
