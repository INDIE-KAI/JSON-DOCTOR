import React, { useState } from 'react';
import {
  Wand2,
  Check,
  Copy,
  Download,
  AlertCircle,
  CheckCircle2,
  GitCompare,
  ArrowRight,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { RepairResult } from '../types';

interface RepairPanelProps {
  repairResult: RepairResult;
  onApplyRepair: () => void;
  onDownloadRepaired: () => void;
}

export const RepairPanel: React.FC<RepairPanelProps> = ({
  repairResult,
  onApplyRepair,
  onDownloadRepaired,
}) => {
  const [copied, setCopied] = useState(false);
  const [diffMode, setDiffMode] = useState<'diff' | 'repaired' | 'split'>('diff');

  const handleCopy = () => {
    navigator.clipboard.writeText(repairResult.repairedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!repairResult.success) {
    return (
      <div id="repair-panel-failed" className="p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Repair Not Possible</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
            {repairResult.errorReason ||
              'The JSON input has irrecoverable structure damage or severe corruption.'}
          </p>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900/80 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 max-w-md mx-auto text-left">
          <p className="font-semibold text-slate-900 dark:text-slate-200 mb-1">Tips to fix manually:</p>
          <ul className="list-disc list-inside space-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
            <li>Check if the string was cut off mid-payload</li>
            <li>Look for missing matching brackets <code>{'{}'}</code> or <code>{'[]'}</code></li>
            <li>Verify quotes are properly escaped with <code>\"</code></li>
          </ul>
        </div>
      </div>
    );
  }

  if (!repairResult.hasChanges) {
    return (
      <div id="repair-panel-clean" className="p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Already Valid & Clean</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
            This JSON has no detectable syntax errors, invalid quotes, or trailing commas. No repairs are needed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div id="repair-panel-preview" className="flex flex-col h-full space-y-3 p-4">
      {/* Top Banner with Summary of Detected Repairs */}
      <div className="p-3.5 rounded-lg bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              {repairResult.changes.length} Repairable Issue
              {repairResult.changes.length === 1 ? '' : 's'} Identified
            </h4>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-apply-repair-main"
              onClick={onApplyRepair}
              className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Apply Repair</span>
            </button>

            <button
              type="button"
              id="btn-copy-repaired"
              onClick={handleCopy}
              className="px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-1"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="btn-download-repaired"
              onClick={onDownloadRepaired}
              className="p-1.5 rounded-md bg-white dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs"
              title="Download repaired file"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Change badges */}
        <div className="flex flex-wrap gap-1.5">
          {repairResult.changes.map((ch) => (
            <div
              key={ch.id}
              className="px-2 py-1 rounded bg-white dark:bg-slate-900/80 border border-amber-200 dark:border-amber-500/20 text-[11px] text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <strong className="text-amber-800 dark:text-amber-300 font-medium">{ch.title}:</strong>
              <span className="text-slate-600 dark:text-slate-300">{ch.description}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Diff View / Code Preview Controls */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <GitCompare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          Proposed Changes Preview
        </span>

        <div className="flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200 dark:border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setDiffMode('diff')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              diffMode === 'diff'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Unified Diff
          </button>
          <button
            type="button"
            onClick={() => setDiffMode('repaired')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
              diffMode === 'repaired'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Repaired Output
          </button>
        </div>
      </div>

      {/* Diff Code Container */}
      <div className="flex-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col font-mono text-xs">
        <div className="flex-1 overflow-auto p-3 space-y-0.5">
          {diffMode === 'diff' ? (
            repairResult.diffLines.map((line, idx) => {
              if (line.type === 'removed') {
                return (
                  <div
                    key={idx}
                    className="flex items-start bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 py-0.5 px-1 rounded -mx-1 font-mono text-xs leading-relaxed"
                  >
                    <span className="w-8 text-right pr-2 text-rose-500 select-none shrink-0">
                      - {line.oldLineNumber}
                    </span>
                    <span className="whitespace-pre overflow-x-auto">{line.content}</span>
                  </div>
                );
              }
              if (line.type === 'added') {
                return (
                  <div
                    key={idx}
                    className="flex items-start bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 py-0.5 px-1 rounded -mx-1 font-mono text-xs leading-relaxed font-semibold"
                  >
                    <span className="w-8 text-right pr-2 text-emerald-600 dark:text-emerald-400 select-none shrink-0">
                      + {line.newLineNumber}
                    </span>
                    <span className="whitespace-pre overflow-x-auto">{line.content}</span>
                  </div>
                );
              }
              return (
                <div
                  key={idx}
                  className="flex items-start text-slate-500 dark:text-slate-400 py-0.5 px-1 text-xs leading-relaxed"
                >
                  <span className="w-8 text-right pr-2 text-slate-400 dark:text-slate-600 select-none shrink-0">
                    {line.newLineNumber}
                  </span>
                  <span className="whitespace-pre overflow-x-auto text-slate-700 dark:text-slate-300">
                    {line.content}
                  </span>
                </div>
              );
            })
          ) : (
            <pre className="text-slate-800 dark:text-slate-200 font-mono text-xs leading-relaxed whitespace-pre">
              {repairResult.repairedText}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
