'use client';
import { useState } from 'react';
import Link from 'next/link';

const CATEGORIES = [
  { label: 'Home', value: 'general' },
  { label: 'For You', value: 'for-you' },
  { label: 'Markets', value: 'markets' },
  { label: 'Business', value: 'business' },
  { label: 'Technology', value: 'technology' },
  { label: 'World', value: 'world' },
  { label: 'Science', value: 'science' },
  { label: 'Health', value: 'health' },
  { label: 'Sports', value: 'sports' },
];

interface NavbarProps {
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  onSearch: (q: string) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  hasInterests?: boolean;
}

export default function Navbar({ activeCategory, onCategoryChange, onSearch, darkMode, onToggleDark, hasInterests }: NavbarProps) {
  const [searchVal, setSearchVal] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) onSearch(searchVal.trim());
  };

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50 shadow-sm">
      <div className="border-b border-gray-100 py-1 px-4 flex items-center justify-between font-sans-et text-xs text-gray-500">
        <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        <div className="flex items-center gap-3">
          <Link href="/bookmarks" className="hover:text-red-600">Bookmarks</Link>
          <button onClick={onToggleDark} className="hover:text-red-600">{darkMode ? '☀ Light' : '☾ Dark'}</button>
        </div>
      </div>
      <div className="px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-red-600 font-bold text-2xl tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>ET</span>
          <span className="text-gray-800 font-bold text-xl tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>Explorer</span>
          <span className="ml-2 text-xs text-gray-400 font-sans-et border-l border-gray-200 pl-2">AI-Powered News</span>
        </div>
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)} placeholder="Search news..."
            className="border border-gray-300 rounded px-3 py-1 text-sm font-sans-et w-56 focus:outline-none focus:border-red-500" />
          <button type="submit" className="bg-red-600 text-white px-3 py-1 text-sm rounded font-sans-et hover:bg-red-700">Search</button>
        </form>
      </div>
      <nav className="px-4 border-t border-gray-100 overflow-x-auto">
        <ul className="flex items-center gap-0 font-sans-et text-sm whitespace-nowrap">
          {CATEGORIES.map(cat => (
            <li key={cat.value}>
              <button
                onClick={() => onCategoryChange(cat.value)}
                className={`px-4 py-2 font-medium transition-colors border-b-2 flex items-center gap-1 ${
                  activeCategory === cat.value ? 'border-red-600 text-red-600' : 'border-transparent text-gray-700 hover:text-red-600'
                }`}
              >
                {cat.label}
                {cat.value === 'for-you' && hasInterests && activeCategory !== 'for-you' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
