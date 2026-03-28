'use client';
import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import ArticleCard from '@/components/ArticleCard';
import NewsNavigator from '@/components/NewsNavigator';
import StoryTimeline from '@/components/StoryTimeline';
import PreferencesModal from '@/components/PreferencesModal';
import { Article } from '@/lib/newsProvider';

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('general');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [showPrefs, setShowPrefs] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchNews = useCallback(async (cat: string, q?: string, currentInterests?: string[]) => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ category: cat, max: '15' });
      if (q) params.set('q', q);
      if (cat === 'for-you' && currentInterests && currentInterests.length > 0) {
        params.set('interests', currentInterests.join(','));
      }
      const res = await fetch(`/api/news?${params}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setArticles(data.articles || []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load news');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchNews(category, undefined, interests); }, [category, fetchNews, interests]);

  useEffect(() => {
    fetch('/api/bookmarks').then(r => r.json()).then(d => setBookmarks((d.bookmarks || []).map((b: { id: string }) => b.id))).catch(() => {});
    fetch('/api/preferences').then(r => r.json()).then(d => { if (d.preferences?.interests) setInterests(d.preferences.interests as string[]); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const handleCategoryChange = (cat: string) => {
    if (cat === 'for-you' && interests.length === 0) { setShowPrefs(true); return; }
    setCategory(cat); setSearchQuery('');
  };

  const handleSearch = (q: string) => { setSearchQuery(q); fetchNews(category, q); };

  const handleBookmark = async (article: Article) => {
    const isBookmarked = bookmarks.includes(article.id);
    if (isBookmarked) {
      await fetch('/api/bookmarks', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: article.id }) });
      setBookmarks(prev => prev.filter(id => id !== article.id));
    } else {
      await fetch('/api/bookmarks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(article) });
      setBookmarks(prev => [...prev, article.id]);
    }
  };

  const handleSavePrefs = async (newInterests: string[]) => {
    setInterests(newInterests); setShowPrefs(false);
    await fetch('/api/preferences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'interests', value: newInterests }) });
    if (newInterests.length > 0) setCategory('for-you');
  };

  const featured = articles[0];
  const leftArticles = articles.slice(1, 6);
  const rightArticles = articles.slice(6, 12);
  const timelineArticles = articles.slice(0, 8);

  return (
    <div className={`min-h-screen bg-white ${darkMode ? 'dark' : ''}`}>
      <Navbar
        activeCategory={category}
        onCategoryChange={handleCategoryChange}
        onSearch={handleSearch}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(d => !d)}
        hasInterests={interests.length > 0}
      />

      <main className="max-w-7xl mx-auto px-4 py-4">
        {/* ET Spotlight box */}
        <div className="mb-5 border border-red-200 rounded-sm bg-red-50 p-4 flex gap-4 items-start">
          <div className="flex-shrink-0">
            <span className="text-xs font-sans-et font-bold text-white bg-red-600 px-2 py-0.5 rounded uppercase tracking-wide">ET Spotlight</span>
          </div>
          <div className="flex-1 min-w-0">
            <a href="https://economictimes.indiatimes.com/industry/media/entertainment/media/dhurandhar-2-box-office-success-pvr-inox-ceo-pramod-arora-multiplex-economy-why-even-a-blockbuster-like-dhurandhar-is-not-bulletproof/articleshow/129733016.cms"
              target="_blank" rel="noopener noreferrer" className="group">
              <h3 className="text-base font-bold leading-snug group-hover:text-red-700 transition-colors mb-1" style={{ fontFamily: 'Georgia, serif' }}>
                Dhurandhar 2: Why even a blockbuster is not bulletproof — PVR INOX&apos;s Pramod Arora bets on better theatres
              </h3>
            </a>
            <p className="text-xs text-gray-600 font-sans-et line-clamp-2">
              PVR INOX CEO Pramod Arora says content may bring audiences in, but experience will bring them back — as the multiplex giant expands into tier-2 cities with a capital-light FOCO model.
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs text-red-600 font-sans-et font-semibold">Economic Times</span>
              <span className="text-xs text-gray-400 font-sans-et">Entertainment · Media</span>
              <a href="https://economictimes.indiatimes.com/industry/media/entertainment/media/dhurandhar-2-box-office-success-pvr-inox-ceo-pramod-arora-multiplex-economy-why-even-a-blockbuster-like-dhurandhar-is-not-bulletproof/articleshow/129733016.cms"
                target="_blank" rel="noopener noreferrer" className="ml-auto text-xs text-red-600 hover:underline font-sans-et">
                Read full story →
              </a>
            </div>
          </div>
        </div>

        {/* Personalization bar */}
        <div className="flex items-center justify-between mb-4 py-2 border-b border-gray-100">
          <div className="flex items-center gap-2">
            {searchQuery && (
              <span className="text-sm font-sans-et text-gray-600">
                Results for: <strong>&quot;{searchQuery}&quot;</strong>
                <button onClick={() => { setSearchQuery(''); fetchNews(category, undefined, interests); }} className="ml-2 text-red-600 hover:underline text-xs">Clear</button>
              </span>
            )}
            {category === 'for-you' && !searchQuery && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400 font-sans-et">Personalized for:</span>
                {interests.map(i => <span key={i} className="text-xs px-2 py-0.5 bg-red-50 text-red-700 rounded font-sans-et">{i}</span>)}
              </div>
            )}
            {category !== 'for-you' && interests.length > 0 && !searchQuery && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400 font-sans-et">Your interests:</span>
                {interests.slice(0, 3).map(i => <span key={i} className="text-xs px-2 py-0.5 bg-red-50 text-red-700 rounded font-sans-et">{i}</span>)}
              </div>
            )}
          </div>
          <button onClick={() => setShowPrefs(true)} className="text-xs font-sans-et text-gray-500 hover:text-red-600 border border-gray-200 px-3 py-1 rounded hover:border-red-400 transition-colors">
            ⚙ Personalize
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded text-sm font-sans-et text-red-700">
            <strong>Error:</strong> {error}
            {error.includes('API_KEY') && <p className="mt-1 text-xs">Please add your API key to <code>.env.local</code> and restart the server.</p>}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />)}</div>
            <div className="col-span-6"><div className="h-64 bg-gray-100 rounded animate-pulse mb-4" /><div className="h-6 bg-gray-100 rounded animate-pulse mb-2" /><div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" /></div>
            <div className="col-span-3 space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />)}</div>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 text-gray-400 font-sans-et"><p className="text-lg mb-2">No articles found</p><p className="text-sm">Try a different category or check your API key</p></div>
        ) : (
          <div className="grid grid-cols-12 gap-6">
            {/* Left column */}
            <div className="col-span-12 md:col-span-3">
              <div className="section-divider mb-3">
                <h3 className="text-xs font-sans-et font-bold text-gray-700 uppercase tracking-wider">
                  {category === 'for-you' ? 'From Your Interests' : 'Latest News'}
                </h3>
              </div>
              <div>
                {leftArticles.map(article => (
                  <ArticleCard key={article.id} article={article} variant="list" onClick={setSelectedArticle}
                    isBookmarked={bookmarks.includes(article.id)} onBookmark={handleBookmark} />
                ))}
              </div>
            </div>

            {/* Center */}
            <div className="col-span-12 md:col-span-6">
              <div className="section-divider mb-3">
                <h3 className="text-xs font-sans-et font-bold text-gray-700 uppercase tracking-wider">
                  {searchQuery ? `Search: ${searchQuery}` : category === 'for-you' ? 'For You' : category.charAt(0).toUpperCase() + category.slice(1)}
                </h3>
              </div>
              {featured && (
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <ArticleCard article={featured} variant="featured" onClick={setSelectedArticle}
                    isBookmarked={bookmarks.includes(featured.id)} onBookmark={handleBookmark} />
                  <button onClick={() => setSelectedArticle(featured)}
                    className="mt-3 text-xs font-sans-et text-red-600 border border-red-200 px-3 py-1.5 rounded hover:bg-red-50 transition-colors">
                    🤖 Open News Navigator
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {articles.slice(1, 5).map(article => (
                  <div key={article.id} className="cursor-pointer group" onClick={() => setSelectedArticle(article)}>
                    {article.image && <img src={article.image} alt={article.title} className="w-full h-32 object-cover mb-2"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                    <h4 className="text-sm font-semibold leading-snug group-hover:text-red-600 transition-colors line-clamp-3" style={{ fontFamily: 'Georgia, serif' }}>{article.title}</h4>
                    <span className="text-xs text-gray-400 font-sans-et">{article.source?.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column */}
            <div className="col-span-12 md:col-span-3">
              <div className="section-divider mb-3">
                <h3 className="text-xs font-sans-et font-bold text-gray-700 uppercase tracking-wider">
                  {category === 'for-you' ? 'Top Picks For You' : 'Trending'}
                </h3>
              </div>
              <div className="mb-6">
                {rightArticles.map((article, i) => (
                  <div key={article.id} className="flex gap-2 py-2 border-b border-gray-100 cursor-pointer group" onClick={() => setSelectedArticle(article)}>
                    <span className="text-2xl font-bold text-gray-100 font-sans-et leading-none w-6 flex-shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      {category === 'for-you' && article.category && (
                        <span className="text-xs text-red-500 font-sans-et font-semibold uppercase tracking-wide block mb-0.5">{article.category}</span>
                      )}
                      <p className="text-sm font-medium leading-snug group-hover:text-red-600 transition-colors line-clamp-2" style={{ fontFamily: 'Georgia, serif' }}>{article.title}</p>
                    </div>
                  </div>
                ))}
              </div>
              <StoryTimeline articles={timelineArticles} onArticleClick={setSelectedArticle} />
            </div>
          </div>
        )}
      </main>

      {selectedArticle && <NewsNavigator article={selectedArticle} onClose={() => setSelectedArticle(null)} />}
      {showPrefs && <PreferencesModal selected={interests} onSave={handleSavePrefs} onClose={() => setShowPrefs(false)} />}
    </div>
  );
}
