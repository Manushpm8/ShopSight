"use client";

import { useState } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for products"
          disabled={isLoading}
          className="w-full px-6 py-4 text-lg text-slate-100 placeholder:text-slate-500 
                   bg-slate-800/50 backdrop-blur-sm border-2 border-slate-700/50 rounded-full shadow-lg
                   focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500
                   disabled:bg-slate-800/30 disabled:cursor-not-allowed
                   transition-all duration-200"
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 
                   bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white 
                   px-6 py-2 rounded-full font-medium shadow-lg
                   disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed
                   transition-all duration-200
                   flex items-center gap-2"
        >
          <Search size={20} />
          <span>Search</span>
        </button>
      </div>
      
      {/* Example queries */}
      <div className="mt-3 text-sm flex flex-wrap items-center gap-2 justify-center">
        <span className="text-slate-400">Try:</span>
        {['Designer Black dress', 'Gemini Blue trousers', 'Half-White sweater'].map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example);
              onSearch(example);
            }}
            className="px-3 py-1 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-full 
                     border border-slate-600/50 hover:border-cyan-500/50
                     transition-all duration-150"
          >
            {example}
          </button>
        ))}
      </div>
    </form>
  );
}

