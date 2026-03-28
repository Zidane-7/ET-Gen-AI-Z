'use client';
import { useState } from 'react';

const INTERESTS = [
  { label: 'Markets & Finance', value: 'markets' },
  { label: 'Business', value: 'business' },
  { label: 'Technology', value: 'technology' },
  { label: 'World News', value: 'world' },
  { label: 'Science', value: 'science' },
  { label: 'Health', value: 'health' },
  { label: 'Sports', value: 'sports' },
  { label: 'Entertainment', value: 'entertainment' },
];

interface PreferencesModalProps {
  selected: string[];
  onSave: (interests: string[]) => void;
  onClose: () => void;
}

export default function PreferencesModal({ selected, onSave, onClose }: PreferencesModalProps) {
  const [interests, setInterests] = useState<string[]>(selected);
  const toggle = (val: string) => setInterests(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white rounded shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: 'Georgia, serif' }}>Personalize Your Feed</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">✕</button>
        </div>
        <p className="text-sm text-gray-500 font-sans-et mb-4">Select topics you care about:</p>
        <div className="grid grid-cols-2 gap-2 mb-6">
          {INTERESTS.map(interest => (
            <button key={interest.value} onClick={() => toggle(interest.value)}
              className={`px-3 py-2 text-sm font-sans-et rounded border transition-colors text-left ${
                interests.includes(interest.value) ? 'border-red-600 bg-red-50 text-red-700' : 'border-gray-200 text-gray-700 hover:border-gray-400'
              }`}>
              {interests.includes(interest.value) ? '✓ ' : ''}{interest.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => onSave(interests)} className="flex-1 bg-red-600 text-white py-2 text-sm font-sans-et rounded hover:bg-red-700">Save Preferences</button>
          <button onClick={onClose} className="px-4 py-2 text-sm font-sans-et border border-gray-200 rounded hover:border-gray-400">Cancel</button>
        </div>
      </div>
    </div>
  );
}
