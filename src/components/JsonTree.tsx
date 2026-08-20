import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Code2,
  Folder,
  FolderOpen,
  Maximize2,
  Minimize2,
  Layers,
  Search,
} from 'lucide-react';
import { formatJsonPath } from '../utils/jsonEngine';
import { SearchMatchItem } from '../types';

interface JsonTreeProps {
  data: any;
  searchQuery?: string;
  caseSensitive?: boolean;
  activeMatchIndex?: number;
  matches?: SearchMatchItem[];
}

interface TreeNodeProps {
  dataKey?: string | number;
  value: any;
  path: (string | number)[];
  depth: number;
  isLast: boolean;
  expandedMap: Record<string, boolean>;
  onToggle: (pathStr: string) => void;
  searchQuery?: string;
  caseSensitive?: boolean;
  activePath?: string;
  onCopyText: (text: string, label: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  dataKey,
  value,
  path,
  depth,
  isLast,
  expandedMap,
  onToggle,
  searchQuery = '',
  caseSensitive = false,
  activePath,
  onCopyText,
}) => {
  const pathStr = formatJsonPath(path);
  const isExpanded = expandedMap[pathStr] ?? (depth < 2);
  const isObject = value !== null && typeof value === 'object' && !Array.isArray(value);
  const isArray = Array.isArray(value);
  const isContainer = isObject || isArray;

  const nodeRef = useRef<HTMLDivElement>(null);
  const isActive = activePath === pathStr;

  useEffect(() => {
    if (isActive && nodeRef.current) {
      nodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  const highlightMatch = (text: string) => {
    if (!searchQuery) return <span>{text}</span>;
    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, flags);
    const parts = text.split(regex);

    return (
      <span>
        {parts.map((part, i) =>
          regex.test(part) ? (
            <mark
              key={i}
              className="bg-amber-400/30 text-amber-200 px-0.5 rounded font-semibold ring-1 ring-amber-400/50"
            >
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  const renderValue = (val: any) => {
    if (val === null) {
      return (
        <span className="text-rose-600 dark:text-rose-400 font-mono italic">
          {highlightMatch('null')}
        </span>
      );
    }
    if (typeof val === 'boolean') {
      return (
        <span className="text-amber-600 dark:text-amber-400 font-mono font-medium">
          {highlightMatch(String(val))}
        </span>
      );
    }
    if (typeof val === 'number') {
      return (
        <span className="text-indigo-600 dark:text-indigo-400 font-mono">
          {highlightMatch(String(val))}
        </span>
      );
    }
    if (typeof val === 'string') {
      const displayStr = `"${val}"`;
      return (
        <span className="text-emerald-700 dark:text-emerald-400 font-mono break-all">
          {highlightMatch(displayStr)}
        </span>
      );
    }
    return null;
  };

  const childEntries = useMemo(() => {
    if (!isContainer) return [];
    if (isArray) {
      return value.map((item: any, idx: number) => ({ key: idx, val: item }));
    }
    return Object.entries(value).map(([k, v]) => ({ key: k, val: v }));
  }, [isContainer, isArray, value]);

  const itemCount = isContainer ? (isArray ? value.length : Object.keys(value).length) : 0;

  return (
    <div
      ref={nodeRef}
      className={`group font-mono text-xs select-text ${
        isActive ? 'bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-500/40 rounded' : ''
      }`}
    >
      <div
        className="flex items-center gap-1.5 py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
        style={{ paddingLeft: `${Math.max(4, depth * 16)}px` }}
      >
        {/* Expand / Collapse Icon */}
        {isContainer ? (
          <button
            type="button"
            onClick={() => onToggle(pathStr)}
            className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
        ) : (
          <span className="w-3.5 h-3.5 shrink-0" />
        )}

        {/* Key Name */}
        {dataKey !== undefined && (
          <span
            className={`font-mono ${
              typeof dataKey === 'number'
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-indigo-900 dark:text-indigo-300 font-semibold'
            }`}
          >
            {typeof dataKey === 'number' ? (
              <span className="text-slate-400 dark:text-slate-500">{dataKey}:</span>
            ) : (
              <span>"{highlightMatch(String(dataKey))}":</span>
            )}
          </span>
        )}

        {/* Container Badge or Primitive Value */}
        {isContainer ? (
          <div
            onClick={() => onToggle(pathStr)}
            className="cursor-pointer inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400"
          >
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              {isArray ? `Array(${itemCount})` : `Object{${itemCount}}`}
            </span>
            {!isExpanded && (
              <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                {isArray ? '[ ... ]' : '{ ... }'}
              </span>
            )}
          </div>
        ) : (
          <div>{renderValue(value)}</div>
        )}

        {/* Node Hover Actions (Copy JSONPath & Copy Value) */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto flex items-center gap-1 text-[10px] shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCopyText(pathStr, `JSONPath: ${pathStr}`);
            }}
            className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1"
            title={`Copy JSONPath: ${pathStr}`}
          >
            <Code2 className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            <span>Path</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const copyVal = typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
              onCopyText(copyVal, 'Value');
            }}
            className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1"
            title="Copy Value"
          >
            <Copy className="w-3 h-3 text-slate-400" />
            <span>Val</span>
          </button>
        </div>
      </div>

      {/* Render Children when expanded */}
      {isContainer && isExpanded && (
        <div className="flex flex-col">
          {childEntries.map((child, idx) => (
            <TreeNode
              key={child.key}
              dataKey={child.key}
              value={child.val}
              path={[...path, child.key]}
              depth={depth + 1}
              isLast={idx === childEntries.length - 1}
              expandedMap={expandedMap}
              onToggle={onToggle}
              searchQuery={searchQuery}
              caseSensitive={caseSensitive}
              activePath={activePath}
              onCopyText={onCopyText}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const JsonTree: React.FC<JsonTreeProps> = ({
  data,
  searchQuery = '',
  caseSensitive = false,
  activeMatchIndex = 0,
  matches = [],
}) => {
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activePath = matches[activeMatchIndex]?.path;

  // Auto-expand paths when active match changes
  useEffect(() => {
    if (!activePath) return;
    // ensure all ancestor segments of activePath are expanded
    const segments = activePath.split(/(?=[.\[])/);
    let current = '$';
    const toExpand: Record<string, boolean> = { '$': true };
    for (const seg of segments) {
      if (seg === '$') continue;
      current += seg;
      toExpand[current] = true;
    }
    setExpandedMap((prev) => ({ ...prev, ...toExpand }));
  }, [activePath]);

  const handleToggle = (pathStr: string) => {
    setExpandedMap((prev) => ({
      ...prev,
      [pathStr]: !(prev[pathStr] ?? false),
    }));
  };

  const handleExpandAll = () => {
    const newMap: Record<string, boolean> = {};
    function setAll(node: any, path: (string | number)[]) {
      const p = formatJsonPath(path);
      newMap[p] = true;
      if (Array.isArray(node)) {
        node.forEach((item, idx) => setAll(item, [...path, idx]));
      } else if (node !== null && typeof node === 'object') {
        Object.entries(node).forEach(([k, v]) => setAll(v, [...path, k]));
      }
    }
    setAll(data, []);
    setExpandedMap(newMap);
  };

  const handleCollapseAll = () => {
    setExpandedMap({ $: false });
  };

  const handleExpandDepth = (maxDepth: number) => {
    const newMap: Record<string, boolean> = {};
    function setDepth(node: any, path: (string | number)[], curDepth: number) {
      const p = formatJsonPath(path);
      newMap[p] = curDepth < maxDepth;
      if (Array.isArray(node)) {
        node.forEach((item, idx) => setDepth(item, [...path, idx], curDepth + 1));
      } else if (node !== null && typeof node === 'object') {
        Object.entries(node).forEach(([k, v]) => setDepth(v, [...path, k], curDepth + 1));
      }
    }
    setDepth(data, [], 0);
    setExpandedMap(newMap);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setToastMessage(`Copied ${label}`);
    setTimeout(() => setToastMessage(null), 1800);
  };

  if (data === undefined) {
    return (
      <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs font-mono">
        No valid JSON data available to render tree.
      </div>
    );
  }

  return (
    <div id="json-tree-container" className="flex flex-col h-full relative">
      {/* Tree Controls Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Tree Controls:
          </span>
          <button
            type="button"
            id="btn-expand-all"
            onClick={handleExpandAll}
            className="px-2 py-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            Expand All
          </button>
          <button
            type="button"
            id="btn-collapse-all"
            onClick={handleCollapseAll}
            className="px-2 py-1 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
          >
            <Minimize2 className="w-3 h-3 text-slate-400" />
            Collapse
          </button>
        </div>

        {/* Quick Depth Levels */}
        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500">Depth:</span>
          <button
            type="button"
            onClick={() => handleExpandDepth(1)}
            className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono cursor-pointer"
            title="Expand 1 level deep"
          >
            L1
          </button>
          <button
            type="button"
            onClick={() => handleExpandDepth(2)}
            className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono cursor-pointer"
            title="Expand 2 levels deep"
          >
            L2
          </button>
          <button
            type="button"
            onClick={() => handleExpandDepth(3)}
            className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-mono cursor-pointer"
            title="Expand 3 levels deep"
          >
            L3
          </button>
        </div>
      </div>

      {/* Recursive Tree Body */}
      <div className="flex-1 overflow-auto p-3 space-y-0.5 bg-white dark:bg-slate-950/60 font-mono">
        <TreeNode
          value={data}
          path={[]}
          depth={0}
          isLast={true}
          expandedMap={expandedMap}
          onToggle={handleToggle}
          searchQuery={searchQuery}
          caseSensitive={caseSensitive}
          activePath={activePath}
          onCopyText={handleCopyText}
        />
      </div>

      {/* Copy Feedback Toast */}
      {toastMessage && (
        <div
          id="tree-toast-feedback"
          className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-emerald-900 dark:bg-emerald-950 border border-emerald-500/40 text-emerald-200 dark:text-emerald-300 text-xs font-mono font-medium shadow-lg flex items-center gap-1.5 animate-in fade-in"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
