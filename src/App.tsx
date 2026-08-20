import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Code,
  FolderTree,
  Wand2,
  CheckCircle2,
  BarChart3,
  Copy,
  Check,
  Search,
  Download,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Maximize2,
  FileText,
} from 'lucide-react';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { JsonEditor } from './components/JsonEditor';
import { ValidationPanel } from './components/ValidationPanel';
import { RepairPanel } from './components/RepairPanel';
import { JsonTree } from './components/JsonTree';
import { SearchBar } from './components/SearchBar';
import { StatsPanel } from './components/StatsPanel';
import { PrivacyModal } from './components/PrivacyBadge';
import { ShortcutsModal } from './components/ShortcutsModal';
import { JSON_SAMPLES, JsonSample } from './data/samples';
import {
  validateJson,
  formatJson,
  minifyJson,
  diagnoseAndRepairJson,
  searchJson,
} from './utils/jsonEngine';
import { EditorSettings, ViewTab } from './types';

export default function App() {
  // Main Input State
  const [jsonText, setJsonText] = useState<string>(() => {
    return JSON_SAMPLES[0].data; // Start with the common broken sample to showcase validation & repair
  });

  // Settings State
  const [settings, setSettings] = useState<EditorSettings>({
    indentSize: 2,
    sortKeys: false,
    wordWrap: true,
    showLineNumbers: true,
    fontSize: 'md',
  });

  // Active View Tab on Right Panel
  const [activeTab, setActiveTab] = useState<ViewTab>('repair');

  // Search State
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  // Modals & Feedback
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [copiedToast, setCopiedToast] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Apply dark mode class to root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [darkMode]);

  // Compute Validation Result
  const validationResult = useMemo(() => {
    return validateJson(jsonText);
  }, [jsonText]);

  // Compute Repair Result
  const repairResult = useMemo(() => {
    return diagnoseAndRepairJson(jsonText, settings.indentSize);
  }, [jsonText, settings.indentSize]);

  // Search Results
  const searchMatches = useMemo(() => {
    if (!validationResult.isValid || !validationResult.parsedData || !searchQuery.trim()) {
      return [];
    }
    return searchJson(validationResult.parsedData, searchQuery, caseSensitive);
  }, [validationResult, searchQuery, caseSensitive]);

  // Reset match index when search query changes
  useEffect(() => {
    setActiveMatchIndex(0);
  }, [searchQuery, caseSensitive]);

  const showNotification = useCallback((msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2500);
  }, []);

  // Format action
  const handleFormat = useCallback(() => {
    if (!jsonText.trim()) {
      showNotification('Editor is empty');
      return;
    }

    try {
      const formatted = formatJson(jsonText, settings.indentSize, settings.sortKeys);
      setJsonText(formatted);
      showNotification('Formatted successfully');
      setActiveTab('tree');
    } catch (e: any) {
      showNotification('Cannot format invalid JSON. Click Repair to fix errors.');
      setActiveTab('repair');
    }
  }, [jsonText, settings.indentSize, settings.sortKeys, showNotification]);

  // Minify action
  const handleMinify = useCallback(() => {
    if (!jsonText.trim()) return;
    try {
      const minified = minifyJson(jsonText);
      setJsonText(minified);
      showNotification('Minified into compact JSON');
    } catch (e: any) {
      showNotification('Cannot minify invalid JSON. Please repair first.');
      setActiveTab('repair');
    }
  }, [jsonText, showNotification]);

  // Validate action
  const handleValidate = useCallback(() => {
    setActiveTab('formatted');
    if (validationResult.isValid) {
      showNotification('Valid RFC 8259 JSON');
    } else {
      showNotification(`Syntax error on Line ${validationResult.error?.line}`);
    }
  }, [validationResult, showNotification]);

  // Repair action - switch to Repair tab
  const handleRepairTab = useCallback(() => {
    setActiveTab('repair');
  }, []);

  // Apply repair explicitly to editor
  const handleApplyRepair = useCallback(() => {
    if (repairResult.success && repairResult.repairedText) {
      setJsonText(repairResult.repairedText);
      showNotification(`Applied ${repairResult.changes.length} repairs successfully`);
      setActiveTab('tree');
    }
  }, [repairResult, showNotification]);

  // Clear editor
  const handleClear = useCallback(() => {
    setJsonText('');
    showNotification('Editor cleared');
  }, [showNotification]);

  // Copy JSON
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(jsonText);
    setCopiedToast(true);
    showNotification('Copied to clipboard');
    setTimeout(() => setCopiedToast(false), 2000);
  }, [jsonText, showNotification]);

  // Download JSON
  const handleDownload = useCallback(() => {
    if (!jsonText.trim()) return;
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('Downloaded data.json');
  }, [jsonText, showNotification]);

  // Download Repaired JSON
  const handleDownloadRepaired = useCallback(() => {
    if (!repairResult.repairedText) return;
    const blob = new Blob([repairResult.repairedText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'repaired-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('Downloaded repaired-data.json');
  }, [repairResult.repairedText, showNotification]);

  // Load sample preset
  const handleLoadSample = useCallback((sample: JsonSample) => {
    setJsonText(sample.data);
    showNotification(`Loaded sample: ${sample.name}`);
    if (sample.category === 'broken') {
      setActiveTab('repair');
    } else {
      setActiveTab('tree');
    }
  }, [showNotification]);

  // Upload file from disk
  const handleUploadFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (typeof content === 'string') {
        setJsonText(content);
        showNotification(`Loaded file: ${file.name}`);
      }
    };
    reader.readAsText(file);
  }, [showNotification]);

  // Update Settings
  const handleUpdateSettings = useCallback((newSettings: Partial<EditorSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
      const isMod = isMac ? e.metaKey : e.ctrlKey;

      // Cmd/Ctrl + Enter -> Format
      if (isMod && e.key === 'Enter') {
        e.preventDefault();
        handleFormat();
        return;
      }

      // Cmd/Ctrl + Shift + R -> Repair Tab / Apply
      if (isMod && e.shiftKey && (e.key === 'R' || e.key === 'r')) {
        e.preventDefault();
        handleRepairTab();
        return;
      }

      // Cmd/Ctrl + Shift + M -> Minify
      if (isMod && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
        e.preventDefault();
        handleMinify();
        return;
      }

      // Cmd/Ctrl + Shift + C -> Copy
      if (isMod && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
        e.preventDefault();
        handleCopy();
        return;
      }

      // Cmd/Ctrl + Shift + D -> Download
      if (isMod && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        handleDownload();
        return;
      }

      // Cmd/Ctrl + F -> Search
      if (isMod && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // Cmd/Ctrl + K -> Clear
      if (isMod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        handleClear();
        return;
      }

      // Escape -> Close Search / Modals
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setPrivacyModalOpen(false);
        setShortcutsModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFormat, handleRepairTab, handleMinify, handleCopy, handleDownload, handleClear]);

  // Search Navigation
  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    setActiveMatchIndex((prev) => (prev > 0 ? prev - 1 : searchMatches.length - 1));
  };

  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    setActiveMatchIndex((prev) => (prev < searchMatches.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-150">
      {/* App Header */}
      <Header
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode(!darkMode)}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        onOpenShortcuts={() => setShortcutsModalOpen(true)}
      />

      {/* Main Workspace Toolbar */}
      <Toolbar
        onFormat={handleFormat}
        onValidate={handleValidate}
        onRepair={handleRepairTab}
        onMinify={handleMinify}
        onClear={handleClear}
        onCopy={handleCopy}
        onDownload={handleDownload}
        onLoadSample={handleLoadSample}
        onUploadFile={handleUploadFile}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        hasErrors={!validationResult.isValid}
        isValid={validationResult.isValid}
        copied={copiedToast}
      />

      {/* Optional Search Bar */}
      {searchOpen && (
        <SearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          currentIndex={activeMatchIndex}
          totalMatches={searchMatches.length}
          onPrevMatch={handlePrevMatch}
          onNextMatch={handleNextMatch}
          caseSensitive={caseSensitive}
          onToggleCase={() => setCaseSensitive(!caseSensitive)}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {/* Main 2-Column Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left Column: JSON Editor */}
        <section className="w-full lg:w-1/2 h-[450px] lg:h-[calc(100vh-105px)] flex flex-col">
          <JsonEditor
            value={jsonText}
            onChange={setJsonText}
            error={validationResult.error}
            onQuickRepair={() => {
              setActiveTab('repair');
            }}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onUploadFile={handleUploadFile}
          />
        </section>

        {/* Right Column: Results & Interactive Inspector Panels */}
        <section className="w-full lg:w-1/2 h-[500px] lg:h-[calc(100vh-105px)] flex flex-col bg-slate-100/50 dark:bg-slate-900/30">
          {/* Panel Tabs Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs px-3 py-1.5 text-xs">
            <div className="flex items-center gap-1 overflow-x-auto py-0.5">
              <button
                type="button"
                id="tab-tree-viewer"
                onClick={() => setActiveTab('tree')}
                className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all text-xs ${
                  activeTab === 'tree'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <FolderTree className="w-3.5 h-3.5" />
                <span>Tree Inspector</span>
                {validationResult.isValid && validationResult.stats && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                    activeTab === 'tree'
                      ? 'bg-slate-800 text-slate-200 dark:bg-slate-200 dark:text-slate-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    {validationResult.stats.totalKeys}
                  </span>
                )}
              </button>

              <button
                type="button"
                id="tab-repair-panel"
                onClick={() => setActiveTab('repair')}
                className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all text-xs ${
                  activeTab === 'repair'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Repair & Diff</span>
                {repairResult.hasChanges && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse"></span>
                )}
              </button>

              <button
                type="button"
                id="tab-validation-panel"
                onClick={() => setActiveTab('formatted')}
                className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all text-xs ${
                  activeTab === 'formatted'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Validation</span>
                {!validationResult.isValid && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                )}
              </button>

              <button
                type="button"
                id="tab-stats-panel"
                onClick={() => setActiveTab('stats')}
                className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all text-xs ${
                  activeTab === 'stats'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Stats & Types</span>
                <span className="sm:hidden">Stats</span>
              </button>
            </div>

            {/* Right Tab Tools (Search trigger) */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="btn-open-search"
                onClick={() => setSearchOpen(!searchOpen)}
                className={`p-1.5 rounded-md border transition-colors ${
                  searchOpen
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800'
                    : 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Search keys & values (Ctrl+F)"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Tab Body */}
          <div className="flex-1 overflow-auto">
            {activeTab === 'tree' && (
              validationResult.isValid && validationResult.parsedData !== undefined ? (
                <JsonTree
                  data={validationResult.parsedData}
                  searchQuery={searchQuery}
                  caseSensitive={caseSensitive}
                  activeMatchIndex={activeMatchIndex}
                  matches={searchMatches}
                />
              ) : (
                <div className="p-8 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Cannot build Tree with syntax errors
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                      {validationResult.error?.humanMessage ||
                        'Fix or repair the JSON syntax to enable tree inspection.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('repair')}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>View Repair & Diff</span>
                  </button>
                </div>
              )
            )}

            {activeTab === 'repair' && (
              <RepairPanel
                repairResult={repairResult}
                onApplyRepair={handleApplyRepair}
                onDownloadRepaired={handleDownloadRepaired}
              />
            )}

            {activeTab === 'formatted' && (
              <ValidationPanel
                result={validationResult}
                onRepairClick={() => setActiveTab('repair')}
              />
            )}

            {activeTab === 'stats' && (
              <StatsPanel stats={validationResult.stats} />
            )}
          </div>
        </section>
      </main>

      {/* Floating Action Toast */}
      {actionNotice && (
        <div
          id="app-action-toast"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-medium shadow-lg border border-slate-800 dark:border-slate-200 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 dark:text-indigo-600" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Modals */}
      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
    </div>
  );
}
