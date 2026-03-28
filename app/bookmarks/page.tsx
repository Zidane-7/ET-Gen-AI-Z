'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Bookmark {
  id: string; title: string; url: string; image: string; source: string; category: string; published_at: string;
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bookmarks').then(r => r.json()).then(d => { setBookmarks(d.bookmarks || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const remove = async (id: string) => {
    await fetch('/api/bookmarks', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 px-4 py-3 flex items-center gap-4">
        <Link href="/" className="text-red-600 font-bold text-xl" style={{ fontFamily: 'Georgia, serif' }}>← ET Explorer</Link>
        <h1 className="text-lg font-bold" style={{ fontFamily: 'Georgia, serif' }}>Bookmarks</h1>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6">
        {loading ? <p className="text-gray-400 font-sans-et">Loading...</p> : bookmarks.length === 0 ? (
          <div className="text-center py-16 text-gray-400 font-sans-et"><p className="text-lg mb-2">No bookmarks yet</p><p className="text-sm">Star articles to save them here</p></div>
        ) : bookmarks.map(b => (
          <div key={b.id} className="flex gap-4 py-4 border-b border-gray-100">
            {b.image && <img src={b.image} alt={b.title} className="w-24 h-20 object-cover flex-shrink-0" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
            <div className="flex-1 min-w-0">
              <span className="text-xs text-red-600 font-sans-et font-semibold">{b.source}</span>
              <a href={b.url} target="_blank" rel="noopener noreferrer">
                <h3 className="text-base font-semibold leading-snug hover:text-red-600 transition-colors mt-1" style={{ fontFamily: 'Georgia, serif' }}>{b.title}</h3>
              </a>
            </div>
            <button onClick={() => remove(b.id)} className="text-gray-300 hover:text-red-600 text-lg flex-shrink-0">★</button>
          </div>
        ))}
      </main>
    </div>
  );
}
