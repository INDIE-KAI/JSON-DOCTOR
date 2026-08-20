import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Wand2,
  Copy,
  Check,
  CornerDownRight,
  Layers,
  Key,
  Hash,
  Binary,
} from 'lucide-react';
import { ValidationResult } from '../types';

interface ValidationPanelProps {
  result: ValidationResult;
  onRepairClick: () => void;
  onJumpToError?: () => void;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  result,
  onRepairClick,
  onJumpToError,
}) => {
  const [copiedLocation, setCopiedLocation] = useState(false);

  const copyLocation = () => {
    if (!result.error) return;
    navigator.clipboard.writeText(
      `Line ${result.error.line}, Column ${result.error.column}: ${result.error.humanMessage}`
    );
    setCopiedLocation(true);
    setTimeout(() => setCopiedLocation(false), 2000);
  };

  if (result.isValid && result.stats) {
    const { stats } = result;
    return (
      <div id="validation-panel-success" className="p-4 space-y-4">
        <div className="flex items-center justify-between p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-900 dark:text-emerald-300">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Valid RFC 8259 JSON</h4>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                No syntax anomalies detected. Ready for parsing and production APIs.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
            PASSED
          </span>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Binary className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Payload Size</span>
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {stats.formattedSize}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              {stats.charCount.toLocaleString()} bytes
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Key className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Total Keys</span>
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {stats.totalKeys.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              {stats.rootType.toUpperCase()}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Max Depth</span>
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {stats.maxDepth} levels
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              nesting depth
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Hash className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Lines</span>
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
              {stats.lineCount.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              {stats.arrayItemsCount} array items
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  const error = result.error;
  if (!error) {
    return (
      <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-sm">
        No JSON loaded yet. Paste JSON into the editor on the left.
      </div>
    );
  }

  const categoryLabels: Record<string, string> = {
    trailing_comma: 'Trailing Comma Issue',
    quotes: 'Quote Format Issue',
    unquoted_key: 'Unquoted Property Key',
    unclosed_bracket: 'Unbalanced Delimiters',
    literal: 'Invalid Constant / Literal',
    comment: 'JSON Comment Detected',
    syntax_error: 'Syntax Parsing Error',
    other: 'Syntax Error',
  };

  return (
    <div id="validation-panel-error" className="p-4 space-y-4">
      {/* Error Header Banner */}
      <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
                  {categoryLabels[error.category] || 'Syntax Error'}
                </span>
                <span className="text-xs font-mono text-rose-800 dark:text-rose-300 font-bold">
                  Line {error.line}, Column {error.column}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-white mt-1.5 leading-snug">
                {error.humanMessage}
              </p>
              {error.fixSuggestion && (
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 bg-white/80 dark:bg-slate-900/60 p-2 rounded-md border border-slate-200 dark:border-slate-800">
                  <strong className="text-amber-700 dark:text-amber-400 font-medium">Recommendation:</strong>{' '}
                  {error.fixSuggestion}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="btn-copy-error-location"
              onClick={copyLocation}
              className="p-1.5 rounded-md bg-white dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs transition-colors"
              title="Copy error location"
            >
              {copiedLocation ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            id="btn-repair-from-validation"
            onClick={onRepairClick}
            className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Diagnose & Repair</span>
          </button>

          {onJumpToError && (
            <button
              type="button"
              id="btn-jump-to-error-location"
              onClick={onJumpToError}
              className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs flex items-center gap-1.5"
            >
              <CornerDownRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Locate in Editor</span>
            </button>
          )}
        </div>
      </div>

      {/* Code Snippet with Line Context & Caret Pointer */}
      <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden font-mono text-xs">
        <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] flex justify-between items-center">
          <span>Error Context</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">Position {error.position}</span>
        </div>

        <div className="p-3.5 space-y-1 overflow-x-auto text-slate-700 dark:text-slate-300">
          {error.snippet.before && (
            <div className="flex items-start text-slate-400 dark:text-slate-500">
              <span className="w-8 text-right pr-3 select-none text-slate-400 dark:text-slate-600">
                {error.line - 1}
              </span>
              <span className="whitespace-pre">{error.snippet.before}</span>
            </div>
          )}

          <div className="flex items-start bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200 py-0.5 rounded -mx-1 px-1 font-semibold">
            <span className="w-8 text-right pr-3 select-none text-rose-600 dark:text-rose-400 font-bold">
              {error.line}
            </span>
            <span className="whitespace-pre">{error.snippet.errorLine}</span>
          </div>

          {/* Pointer caret */}
          <div className="flex items-start text-amber-600 dark:text-amber-400 font-bold">
            <span className="w-8 text-right pr-3 select-none"></span>
            <span className="whitespace-pre">
              {' '.repeat(Math.max(0, error.snippet.columnPointer - 1)) + '^'}
            </span>
          </div>

          {error.snippet.after && (
            <div className="flex items-start text-slate-400 dark:text-slate-500">
              <span className="w-8 text-right pr-3 select-none text-slate-400 dark:text-slate-600">
                {error.line + 1}
              </span>
              <span className="whitespace-pre">{error.snippet.after}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
