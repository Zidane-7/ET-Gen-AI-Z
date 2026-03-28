import axios from 'axios';

export interface Article {
  id: string;
  title: string;
  description: string;
  content: string;
  url: string;
  image: string;
  publishedAt: string;
  source: { name: string; url: string };
  category?: string;
}

const GNEWS_BASE = 'https://gnews.io/api/v4';

function makeId(url: string): string {
  return Buffer.from(url).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);
}

export async function fetchTopHeadlines(category = 'general', lang = 'en', max = 10): Promise<Article[]> {
  const key = process.env.GNEWS_API_KEY;
  if (!key) throw new Error('GNEWS_API_KEY not set');
  const topicMap: Record<string, string> = {
    general: 'breaking-news', business: 'business', technology: 'technology',
    science: 'science', health: 'health', sports: 'sports', entertainment: 'entertainment',
    markets: 'business', world: 'world',
  };
  const topic = topicMap[category] || 'breaking-news';
  try {
    const res = await axios.get(`${GNEWS_BASE}/top-headlines`, {
      params: { topic, lang, max, apikey: key },
    });
    return (res.data.articles || []).map((a: Record<string, unknown>) => ({
      id: makeId(a.url as string),
      title: a.title as string,
      description: a.description as string || '',
      content: a.content as string || '',
      url: a.url as string,
      image: a.image as string || '',
      publishedAt: a.publishedAt as string,
      source: { name: (a.source as Record<string, string>)?.name || '', url: (a.source as Record<string, string>)?.url || '' },
      category,
    }));
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      const detail = err.response?.data?.errors?.[0] || err.response?.data?.message || err.message;
      throw new Error(`GNews error (${err.response?.status}): ${detail}`);
    }
    throw err;
  }
}

export async function searchNews(query: string, max = 10): Promise<Article[]> {
  const key = process.env.GNEWS_API_KEY;
  if (!key) throw new Error('GNEWS_API_KEY not set');
  const res = await axios.get(`${GNEWS_BASE}/search`, {
    params: { q: query, lang: 'en', max, apikey: key },
  });
  return (res.data.articles || []).map((a: Record<string, unknown>) => ({
    id: makeId(a.url as string),
    title: a.title as string,
    description: a.description as string || '',
    content: a.content as string || '',
    url: a.url as string,
    image: a.image as string || '',
    publishedAt: a.publishedAt as string,
    source: { name: (a.source as Record<string, string>)?.name || '', url: (a.source as Record<string, string>)?.url || '' },
  }));
}
