'use client';
import { Article } from '@/lib/newsProvider';

interface ArticleCardProps {
  article: Article;
  variant?: 'featured' | 'list' | 'compact';
  onClick: (article: Article) => void;
  isBookmarked?: boolean;
  onBookmark?: (article: Article) => void;
}

export default function ArticleCard({ article, variant = 'list', onClick, isBookmarked, onBookmark }: ArticleCardProps) {
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  if (variant === 'featured') {
    return (
      <div className="article-card cursor-pointer group" onClick={() => onClick(article)}>
        {article.image && (
          <div className="relative overflow-hidden mb-3">
            <img src={article.image} alt={article.title} className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
        )}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-sans-et text-red-600 font-semibold uppercase tracking-wide">{article.source?.name}</span>
          <span className="text-xs text-gray-400 font-sans-et">{timeAgo(article.publishedAt)}</span>
          {onBookmark && (
            <button onClick={e => { e.stopPropagation(); onBookmark(article); }} className="ml-auto text-gray-400 hover:text-red-600 text-sm">
              {isBookmarked ? '★' : '☆'}
            </button>
          )}
        </div>
        <h2 className="text-xl font-bold leading-tight mb-2 group-hover:text-red-600 transition-colors" style={{ fontFamily: 'Georgia, serif' }}>{article.title}</h2>
        <p className="text-gray-600 text-sm leading-relaxed font-sans-et line-clamp-3">{article.description}</p>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex gap-3 py-3 border-b border-gray-100 cursor-pointer group" onClick={() => onClick(article)}>
        {article.image && <img src={article.image} alt={article.title} className="w-16 h-16 object-cover flex-shrink-0"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold leading-tight group-hover:text-red-600 transition-colors line-clamp-2" style={{ fontFamily: 'Georgia, serif' }}>{article.title}</h4>
          <span className="text-xs text-gray-400 font-sans-et">{timeAgo(article.publishedAt)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-3 border-b border-gray-100 cursor-pointer group" onClick={() => onClick(article)}>
      <div className="flex gap-3">
        {article.image && <img src={article.image} alt={article.title} className="w-24 h-20 object-cover flex-shrink-0"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-sans-et text-red-600 font-semibold">{article.source?.name}</span>
            <span className="text-xs text-gray-400 font-sans-et">{timeAgo(article.publishedAt)}</span>
            {onBookmark && (
              <button onClick={e => { e.stopPropagation(); onBookmark(article); }} className="ml-auto text-gray-400 hover:text-red-600 text-xs">
                {isBookmarked ? '★' : '☆'}
              </button>
            )}
          </div>
          <h3 className="text-base font-semibold leading-snug group-hover:text-red-600 transition-colors line-clamp-2" style={{ fontFamily: 'Georgia, serif' }}>{article.title}</h3>
          <p className="text-gray-500 text-xs mt-1 line-clamp-2 font-sans-et">{article.description}</p>
        </div>
      </div>
    </div>
  );
}
