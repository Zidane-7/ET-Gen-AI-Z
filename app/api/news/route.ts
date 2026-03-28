import { NextRequest, NextResponse } from 'next/server';
import { fetchTopHeadlines, searchNews, Article } from '@/lib/newsProvider';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || 'general';
  const query = searchParams.get('q') || '';
  const max = parseInt(searchParams.get('max') || '15');
  const interests = searchParams.get('interests') || '';

  try {
    let articles: Article[];
    if (query) {
      articles = await searchNews(query, max);
    } else if (category === 'for-you' && interests) {
      const topics = interests.split(',').filter(Boolean);
      const perTopic = Math.max(3, Math.ceil(max / topics.length));
      const results = await Promise.allSettled(topics.map(t => fetchTopHeadlines(t, 'en', perTopic)));
      const merged: Article[] = [];
      const seen = new Set<string>();
      for (const r of results) {
        if (r.status === 'fulfilled') {
          for (const a of r.value) {
            if (!seen.has(a.id)) { seen.add(a.id); merged.push(a); }
          }
        }
      }
      merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      articles = merged.slice(0, max);
    } else {
      articles = await fetchTopHeadlines(category, 'en', max);
    }
    return NextResponse.json({ articles });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed to fetch news' }, { status: 500 });
  }
}
