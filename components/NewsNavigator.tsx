'use client';
import { useState, useEffect, useRef } from 'react';
import { Article } from '@/lib/newsProvider';

const INDIAN_LANGUAGES = [
  { label: 'Hindi', value: 'Hindi' },
  { label: 'Bengali', value: 'Bengali' },
  { label: 'Telugu', value: 'Telugu' },
  { label: 'Marathi', value: 'Marathi' },
  { label: 'Tamil', value: 'Tamil' },
  { label: 'Gujarati', value: 'Gujarati' },
  { label: 'Kannada', value: 'Kannada' },
  { label: 'Malayalam', value: 'Malayalam' },
  { label: 'Odia', value: 'Odia' },
  { label: 'Punjabi', value: 'Punjabi' },
  { label: 'Urdu', value: 'Urdu' },
  { label: 'Assamese', value: 'Assamese' },
  { label: 'Maithili', value: 'Maithili' },
  { label: 'Nepali', value: 'Nepali' },
  { label: 'Sindhi', value: 'Sindhi' },
  { label: 'Sanskrit', value: 'Sanskrit' },
  { label: 'Konkani', value: 'Konkani' },
  { label: 'Dogri', value: 'Dogri' },
  { label: 'Manipuri', value: 'Manipuri' },
];

interface Summary { bullets: string[]; keyPoints: string[]; whyItMatters: string; }

export default function NewsNavigator({ article, onClose }: { article: Article; onClose: () => void }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [translated, setTranslated] = useState<{ title: string; description: string; body: string } | null>(null);
  const [loadingTranslate, setLoadingTranslate] = useState(false);
  const [selectedLang, setSelectedLang] = useState('');
  const [showTranslation, setShowTranslation] = useState(false);
  const [videoData, setVideoData] = useState<{ videoUrl?: string; script?: string; message?: string } | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [activeTab, setActiveTab] = useState<'read' | 'summary' | 'qa' | 'video'>('read');
  const [fullContent, setFullContent] = useState('');
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState('');
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const content = article.content || article.description || '';

  // Fetch full article on mount
  useEffect(() => {
    const fetchFullContent = async () => {
      setLoadingContent(true);
      try {
        const res = await fetch('/api/fetch-article', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: article.url }) });
        const data = await res.json();
        if (data.content) setFullContent(data.content);
      } catch { /* silently fail */ } finally { setLoadingContent(false); }
    };
    fetchFullContent();
  }, [article.url]);

  // Reset audio when language changes
  useEffect(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    setIsPlaying(false);
  }, [selectedLang, showTranslation]);

  const handleSummarize = async () => {
    setLoadingSummary(true); setError('');
    try {
      const res = await fetch('/api/summarize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: article.title, content }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSummary(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Failed'); } finally { setLoadingSummary(false); }
  };

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoadingAnswer(true); setError('');
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: article.title, content, question }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnswer(data.answer);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Failed'); } finally { setLoadingAnswer(false); }
  };

  const handleTranslate = async (lang: string) => {
    if (!lang) return;
    if (lang === selectedLang && translated) { setShowTranslation(v => !v); return; }
    setSelectedLang(lang); setTranslated(null); setShowTranslation(false); setLoadingTranslate(true); setError('');
    try {
      const res = await fetch('/api/translate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: article.title, description: article.description, body: (fullContent || content).slice(0, 2000), language: lang }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setTranslated({ title: data.title, description: data.description, body: data.body });
      setShowTranslation(true);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Translation failed'); } finally { setLoadingTranslate(false); }
  };

  const handleListen = async () => {
    // Toggle pause/play if already loaded
    if (audioRef.current) {
      if (isPlaying) { audioRef.current.pause(); setIsPlaying(false); }
      else { audioRef.current.play(); setIsPlaying(true); }
      return;
    }
    setLoadingAudio(true); setError('');
    try {
      const textToRead = showTranslation && translated
        ? `${translated.title}. ${translated.description} ${translated.body}`
        : `${article.title}. ${article.description} ${fullContent || content}`;

      const res = await fetch('/api/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToRead.slice(0, 5000) }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || 'TTS failed'); }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      audio.play();
      setIsPlaying(true);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Listen failed'); } finally { setLoadingAudio(false); }
  };

  const handleGenerateVideo = async () => {
    setLoadingVideo(true); setError('');
    try {
      const res = await fetch('/api/generate-video', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: article.title, content, id: article.id }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setVideoData(data);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Video generation failed'); } finally { setLoadingVideo(false); }
  };

  const displayTitle = showTranslation && translated?.title ? translated.title : article.title;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40" onClick={onClose}>
      <div className="bg-white h-full w-full max-w-2xl overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="text-red-600 font-bold text-sm font-sans-et">NEWS NAVIGATOR</span>
            <span className="text-xs text-gray-400 font-sans-et">AI-Powered Briefing</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl">✕</button>
        </div>

        <div className="p-5">
          <h2 className="text-xl font-bold leading-tight mb-1" style={{ fontFamily: 'Georgia, serif' }}>{displayTitle}</h2>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs text-red-600 font-sans-et font-semibold">{article.source?.name}</span>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 font-sans-et hover:underline">Read original ↗</a>
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap gap-2 mb-5">
            <div className="flex items-center gap-2">
              <select value={selectedLang} onChange={e => handleTranslate(e.target.value)} disabled={loadingTranslate}
                className="border border-gray-300 rounded px-2 py-1.5 text-xs font-sans-et focus:outline-none focus:border-red-500 disabled:opacity-50 bg-white">
                <option value="">🌐 Translate to...</option>
                {INDIAN_LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
              {loadingTranslate && <span className="text-xs text-gray-400 font-sans-et animate-pulse">Translating...</span>}
              {translated && !loadingTranslate && (
                <button onClick={() => { setShowTranslation(false); setSelectedLang(''); setTranslated(null); }}
                  className="text-xs font-sans-et text-gray-500 hover:text-red-600 border border-gray-200 px-2 py-1 rounded">
                  🇬🇧 English
                </button>
              )}
            </div>

            {/* Listen button */}
            <button onClick={handleListen} disabled={loadingAudio}
              className={`px-3 py-1.5 text-xs font-sans-et border rounded transition-colors disabled:opacity-50 flex items-center gap-1 ${
                isPlaying ? 'border-red-500 text-red-600 bg-red-50' : 'border-gray-300 hover:border-red-500 hover:text-red-600'
              }`}>
              {loadingAudio
                ? <><span className="inline-block w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" /> Preparing...</>
                : isPlaying ? '⏸ Pause' : '🎧 Listen'}
            </button>

            <button onClick={() => { setActiveTab('video'); if (!videoData) handleGenerateVideo(); }} disabled={loadingVideo}
              className="px-3 py-1.5 text-xs font-sans-et border border-gray-300 rounded hover:border-red-500 hover:text-red-600 transition-colors disabled:opacity-50">
              {loadingVideo ? 'Generating...' : '🎥 Generate Video'}
            </button>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700 font-sans-et">{error}</div>}

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-4">
            {(['read', 'summary', 'qa', 'video'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-sans-et font-medium border-b-2 transition-colors ${activeTab === tab ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
                {tab === 'read' ? 'Read' : tab === 'summary' ? 'AI Summary' : tab === 'qa' ? 'Ask Questions' : 'Video'}
              </button>
            ))}
          </div>

          {/* Read Tab */}
          {activeTab === 'read' && (
            <div>
              {loadingTranslate ? (
                <div className="space-y-3">
                  <div className="h-6 bg-gray-100 rounded animate-pulse w-3/4" />
                  {[1,2,3,4,5].map(i => <div key={i} className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${80 + (i % 3) * 7}%` }} />)}
                </div>
              ) : loadingContent ? (
                <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: `${85 + (i % 3) * 5}%` }} />)}</div>
              ) : (
                <div>
                  {(article.description || (showTranslation && translated?.description)) && (
                    <p className="text-base text-gray-700 font-semibold leading-relaxed mb-4 pb-4 border-b border-gray-100" style={{ fontFamily: 'Georgia, serif' }}>
                      {showTranslation && translated?.description ? translated.description : article.description}
                    </p>
                  )}
                  {(fullContent || (showTranslation && translated?.body)) && (
                    <div className="text-sm leading-relaxed text-gray-800 whitespace-pre-line" style={{ fontFamily: 'Georgia, serif' }}>
                      {showTranslation && translated?.body ? translated.body : fullContent}
                    </div>
                  )}
                  {!fullContent && !showTranslation && (
                    <p className="text-sm text-gray-600 leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>{article.description}</p>
                  )}
                  <a href={article.url} target="_blank" rel="noopener noreferrer"
                    className="inline-block mt-6 text-xs font-sans-et text-red-600 border border-red-200 px-3 py-1.5 rounded hover:bg-red-50 transition-colors">
                    Read on {article.source?.name} ↗
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div>
              {!summary && <button onClick={handleSummarize} disabled={loadingSummary}
                className="w-full py-2.5 bg-red-600 text-white text-sm font-sans-et rounded hover:bg-red-700 disabled:opacity-50">
                {loadingSummary ? 'Analyzing...' : 'Generate AI Summary'}
              </button>}
              {loadingSummary && <div className="mt-4 space-y-2">{[1,2,3].map(i => <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" />)}</div>}
              {summary && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-sans-et font-bold text-gray-500 uppercase tracking-wider mb-3">Summary</h4>
                    <ul className="space-y-2">{summary.bullets.map((b, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed"><span className="text-red-600 font-bold mt-0.5">•</span><span>{b}</span></li>)}</ul>
                  </div>
                  {summary.keyPoints.length > 0 && (
                    <div>
                      <h4 className="text-xs font-sans-et font-bold text-gray-500 uppercase tracking-wider mb-3">Key Points</h4>
                      <ul className="space-y-2">{summary.keyPoints.map((p, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed"><span className="text-gray-400 font-bold mt-0.5">—</span><span>{p}</span></li>)}</ul>
                    </div>
                  )}
                  {summary.whyItMatters && (
                    <div className="p-4 bg-gray-50 border-l-4 border-red-600">
                      <h4 className="text-xs font-sans-et font-bold text-gray-500 uppercase tracking-wider mb-2">Why It Matters</h4>
                      <p className="text-sm leading-relaxed text-gray-700">{summary.whyItMatters}</p>
                    </div>
                  )}
                  <button onClick={() => setSummary(null)} className="text-xs text-gray-400 hover:text-gray-600 font-sans-et">Regenerate</button>
                </div>
              )}
            </div>
          )}

          {/* Q&A Tab */}
          {activeTab === 'qa' && (
            <div>
              <p className="text-sm text-gray-500 font-sans-et mb-4">Ask anything about this article.</p>
              <div className="flex gap-2 mb-4">
                <input type="text" value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAsk()}
                  placeholder="e.g. What is the impact on markets?"
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm font-sans-et focus:outline-none focus:border-red-500" />
                <button onClick={handleAsk} disabled={loadingAnswer || !question.trim()}
                  className="px-4 py-2 bg-red-600 text-white text-sm font-sans-et rounded hover:bg-red-700 disabled:opacity-50">Ask</button>
              </div>
              {loadingAnswer && <div className="h-4 bg-gray-100 rounded animate-pulse mb-2" />}
              {answer && <div className="p-4 bg-gray-50 rounded border border-gray-200"><p className="text-xs font-sans-et text-gray-400 mb-2 uppercase tracking-wide">Answer</p><p className="text-sm leading-relaxed">{answer}</p></div>}
              <div className="mt-4">
                <p className="text-xs text-gray-400 font-sans-et mb-2">Suggested questions:</p>
                <div className="flex flex-wrap gap-2">
                  {['What caused this?', 'Who is affected?', 'What happens next?', 'Market impact?'].map(q => (
                    <button key={q} onClick={() => setQuestion(q)} className="text-xs px-2 py-1 border border-gray-200 rounded font-sans-et hover:border-red-400 hover:text-red-600 transition-colors">{q}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Video Tab */}
          {activeTab === 'video' && (
            <div>
              {!videoData && !loadingVideo && <button onClick={handleGenerateVideo} className="w-full py-2.5 bg-red-600 text-white text-sm font-sans-et rounded hover:bg-red-700">🎥 Generate Video Brief</button>}
              {loadingVideo && <div className="text-center py-8"><div className="inline-block w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin mb-3" /><p className="text-sm text-gray-500 font-sans-et">Generating video script...</p></div>}
              {videoData && (
                <div className="space-y-4">
                  {videoData.message && <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-xs font-sans-et text-yellow-800">{videoData.message}</div>}
                  {videoData.script && <div><h4 className="text-xs font-sans-et font-bold text-gray-500 uppercase tracking-wider mb-2">Video Script</h4><div className="p-4 bg-gray-50 rounded border border-gray-200 text-sm leading-relaxed whitespace-pre-wrap">{videoData.script}</div></div>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
