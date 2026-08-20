import React from 'react';
import {
  PieChart,
  Binary,
  Layers,
  Key,
  Hash,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import { JsonStats } from '../types';

interface StatsPanelProps {
  stats?: JsonStats;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  if (!stats) {
    return (
      <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-xs font-mono">
        Inspect statistics requires valid JSON input.
      </div>
    );
  }

  const { typeCounts } = stats;
  const totalNodes =
    typeCounts.string +
    typeCounts.number +
    typeCounts.boolean +
    typeCounts.null +
    typeCounts.object +
    typeCounts.array;

  const typeConfig = [
    { label: 'Strings', count: typeCounts.string, color: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Numbers', count: typeCounts.number, color: 'bg-indigo-500', textColor: 'text-indigo-600 dark:text-indigo-400' },
    { label: 'Booleans', count: typeCounts.boolean, color: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
    { label: 'Nulls', count: typeCounts.null, color: 'bg-rose-500', colorBar: 'bg-rose-500', textColor: 'text-rose-600 dark:text-rose-400' },
    { label: 'Objects', count: typeCounts.object, color: 'bg-blue-500', textColor: 'text-blue-600 dark:text-blue-400' },
    { label: 'Arrays', count: typeCounts.array, color: 'bg-purple-500', textColor: 'text-purple-600 dark:text-purple-400' },
  ];

  return (
    <div id="stats-panel-view" className="p-4 space-y-4 overflow-auto">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Binary className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Byte Size</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {stats.formattedSize}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            {stats.byteSize.toLocaleString()} raw bytes
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Key className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <span>Object Keys</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {stats.totalKeys.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            Root: {stats.rootType}
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Max Nesting</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {stats.maxDepth} Levels
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            Hierarchy depth
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Hash className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Total Lines</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {stats.lineCount.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            {stats.charCount.toLocaleString()} characters
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <FileSpreadsheet className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Array Items</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {stats.arrayItemsCount.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            Across {typeCounts.array} arrays
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Total Nodes</span>
          </div>
          <p className="text-base font-bold text-slate-900 dark:text-white font-mono mt-1">
            {totalNodes.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            Parsed tokens
          </span>
        </div>
      </div>

      {/* Type Distribution Breakdown */}
      <div className="p-4 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <PieChart className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Type Distribution
          </h4>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {totalNodes} Total Elements
          </span>
        </div>

        {/* Stacked Percentage Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
          {typeConfig.map((item) => {
            const pct = totalNodes > 0 ? (item.count / totalNodes) * 100 : 0;
            if (pct === 0) return null;
            return (
              <div
                key={item.label}
                className={`${item.colorBar || item.color} h-full transition-all`}
                style={{ width: `${pct}%` }}
                title={`${item.label}: ${item.count} (${pct.toFixed(1)}%)`}
              />
            );
          })}
        </div>

        {/* Legend Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
          {typeConfig.map((item) => {
            const pct = totalNodes > 0 ? ((item.count / totalNodes) * 100).toFixed(1) : '0';
            return (
              <div
                key={item.label}
                className="p-2 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${item.colorBar || item.color}`} />
                  <span className="text-slate-600 dark:text-slate-300 text-[11px]">{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <strong className={item.textColor}>{item.count}</strong>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
