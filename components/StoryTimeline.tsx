'use client';
import { Article } from '@/lib/newsProvider';

interface StoryTimelineProps {
  articles: Article[];
  onArticleClick: (article: Article) => void;
}

export default function StoryTimeline({ articles, onArticleClick }: StoryTimelineProps) {
  const grouped: Record<string, Article[]> = {};
  for (const a of articles) {
    const key = a.title.split(' ').slice(0, 3).join(' ');
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(a);
  }
  const timelines = Object.values(grouped).filter(g => g.length > 1);
  const singles = Object.values(grouped).filter(g => g.length === 1).map(g => g[0]);

  if (timelines.length === 0 && singles.length === 0) return null;

  return (
    <div>
      <div className="section-divider mb-3">
        <h3 className="text-xs font-sans-et font-bold text-gray-700 uppercase tracking-wider">Story Timeline</h3>
      </div>
      {timelines.map((group, i) => (
        <div key={i} className="mb-4">
          <div className="relative pl-4 border-l-2 border-red-200">
            {group.map((a, j) => (
              <div key={j} className="mb-2 cursor-pointer group" onClick={() => onArticleClick(a)}>
                <div className="absolute -left-1.5 w-3 h-3 rounded-full bg-red-400 border-2 border-white" style={{ top: `${j * 48 + 4}px` }} />
                <p className="text-xs font-sans-et text-gray-400">{new Date(a.publishedAt).toLocaleDateString()}</p>
                <p className="text-sm font-medium leading-snug group-hover:text-red-600 transition-colors line-clamp-2" style={{ fontFamily: 'Georgia, serif' }}>{a.title}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
      {singles.slice(0, 3).map(a => (
        <div key={a.id} className="py-2 border-b border-gray-100 cursor-pointer group" onClick={() => onArticleClick(a)}>
          <p className="text-sm font-medium leading-snug group-hover:text-red-600 transition-colors line-clamp-2" style={{ fontFamily: 'Georgia, serif' }}>{a.title}</p>
        </div>
      ))}
    </div>
  );
}
