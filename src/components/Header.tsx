import React from 'react';
import { Activity, Sun, Moon, Keyboard, Sparkles } from 'lucide-react';
import { PrivacyBadge } from './PrivacyBadge';

interface HeaderProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenPrivacy: () => void;
  onOpenShortcuts: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleTheme,
  onOpenPrivacy,
  onOpenShortcuts,
}) => {
  return (
    <header
      id="app-header"
      className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 py-2.5 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs font-mono font-bold text-sm">
            <Activity className="w-4 h-4" />
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 font-sans">
                JSON Doctor
              </h1>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60">
                client-only
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Validate, repair, format & inspect JSON
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <PrivacyBadge onClick={onOpenPrivacy} />

          <button
            type="button"
            id="btn-shortcuts-toggle"
            onClick={onOpenShortcuts}
            className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-700/50 transition-all text-xs flex items-center gap-1.5"
            title="Keyboard shortcuts"
          >
            <Keyboard className="w-4 h-4" />
            <span className="hidden md:inline text-xs">Shortcuts</span>
          </button>

          <button
            type="button"
            id="btn-theme-toggle"
            onClick={onToggleTheme}
            className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-700/50 transition-all"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
