import React from 'react';
import { Search, ChevronUp, ChevronDown, X, CaseSensitive } from 'lucide-react';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  currentIndex: number;
  totalMatches: number;
  onPrevMatch: () => void;
  onNextMatch: () => void;
  caseSensitive: boolean;
  onToggleCase: () => void;
  onClose?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  currentIndex,
  totalMatches,
  onPrevMatch,
  onNextMatch,
  caseSensitive,
  onToggleCase,
  onClose,
}) => {
  return (
    <div
      id="search-bar-widget"
      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs"
    >
      <div className="relative flex-1 max-w-sm flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
        <input
          type="text"
          id="search-input-field"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search keys, values, or JSONPath..."
          className="w-full pl-8 pr-7 py-1 rounded-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 text-xs font-mono"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="absolute right-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Match indicator */}
      {query && (
        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span className="px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
            {totalMatches > 0 ? `${currentIndex + 1} / ${totalMatches}` : '0 results'}
          </span>

          <button
            type="button"
            id="btn-search-prev"
            onClick={onPrevMatch}
            disabled={totalMatches === 0}
            className="p-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Previous match"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            id="btn-search-next"
            onClick={onNextMatch}
            disabled={totalMatches === 0}
            className="p-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Next match"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        id="btn-toggle-case-sensitive"
        onClick={onToggleCase}
        className={`p-1 rounded-md border transition-colors cursor-pointer ${
          caseSensitive
            ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
            : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
        }`}
        title="Case sensitive matching"
      >
        <CaseSensitive className="w-3.5 h-3.5" />
      </button>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 ml-auto cursor-pointer"
          title="Close search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
