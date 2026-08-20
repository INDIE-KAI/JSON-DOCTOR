import React, { useState } from 'react';
import {
  Wand2,
  Check,
  Minimize2,
  Trash2,
  Copy,
  Download,
  FileCode2,
  ChevronDown,
  CheckCircle,
  FileUp,
  Settings2,
  ArrowUpDown,
  AlignLeft,
} from 'lucide-react';
import { EditorSettings } from '../types';
import { JSON_SAMPLES, JsonSample } from '../data/samples';

interface ToolbarProps {
  onFormat: () => void;
  onValidate: () => void;
  onRepair: () => void;
  onMinify: () => void;
  onClear: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onLoadSample: (sample: JsonSample) => void;
  onUploadFile: (file: File) => void;
  settings: EditorSettings;
  onUpdateSettings: (settings: Partial<EditorSettings>) => void;
  hasErrors: boolean;
  isValid: boolean;
  copied: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onFormat,
  onValidate,
  onRepair,
  onMinify,
  onClear,
  onCopy,
  onDownload,
  onLoadSample,
  onUploadFile,
  settings,
  onUpdateSettings,
  hasErrors,
  isValid,
  copied,
}) => {
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  return (
    <div
      id="app-toolbar"
      className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs transition-colors"
    >
      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          id="btn-format"
          onClick={onFormat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white font-medium shadow-xs transition-all active:scale-95"
          title="Format and pretty-print JSON (Ctrl+Enter)"
        >
          <AlignLeft className="w-3.5 h-3.5" />
          <span>Format</span>
        </button>

        <button
          type="button"
          id="btn-repair"
          onClick={onRepair}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium shadow-xs transition-all active:scale-95 ${
            hasErrors
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold ring-2 ring-amber-400/30 animate-pulse'
              : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80'
          }`}
          title="Detect and preview safe repairs for broken JSON"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Repair</span>
          {hasErrors && (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950"></span>
          )}
        </button>

        <button
          type="button"
          id="btn-validate"
          onClick={onValidate}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 transition-colors"
          title="Run strict syntax and structural validator"
        >
          <CheckCircle className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">Validate</span>
        </button>

        <button
          type="button"
          id="btn-minify"
          onClick={onMinify}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 transition-colors"
          title="Minify JSON into a single compact line"
        >
          <Minimize2 className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">Minify</span>
        </button>

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

        {/* Load Sample Dropdown */}
        <div className="relative">
          <button
            type="button"
            id="btn-samples-dropdown"
            onClick={() => setSamplesOpen(!samplesOpen)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span className="hidden md:inline">Samples</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {samplesOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setSamplesOpen(false)}
              />
              <div className="absolute left-0 mt-1.5 w-64 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-30 divide-y divide-slate-100 dark:divide-slate-800/60">
                <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Test Presets
                </div>
                <div className="py-1">
                  {JSON_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        onLoadSample(sample);
                        setSamplesOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-xs text-slate-700 dark:text-slate-200 flex flex-col"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-900 dark:text-slate-200">{sample.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                            sample.category === 'broken'
                              ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20'
                              : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                          }`}
                        >
                          {sample.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {sample.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Upload File Button */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.txt,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          id="btn-upload-file"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 transition-colors"
          title="Upload .json file from computer"
        >
          <FileUp className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden lg:inline">Upload</span>
        </button>
      </div>

      {/* Right Controls: Formatting Options & File Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Indent Selector */}
        <div className="flex items-center rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-0.5 text-slate-700 dark:text-slate-300">
          <button
            type="button"
            onClick={() => onUpdateSettings({ indentSize: 2 })}
            className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
              settings.indentSize === 2
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="2 spaces indentation"
          >
            2sp
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ indentSize: 4 })}
            className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
              settings.indentSize === 4
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="4 spaces indentation"
          >
            4sp
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ indentSize: 'tab' })}
            className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
              settings.indentSize === 'tab'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Tab indentation"
          >
            Tab
          </button>
        </div>

        {/* Key Sort Toggle */}
        <button
          type="button"
          id="btn-sort-keys"
          onClick={() => onUpdateSettings({ sortKeys: !settings.sortKeys })}
          className={`p-1.5 rounded-md border transition-colors ${
            settings.sortKeys
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent shadow-xs'
              : 'bg-white dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700/80 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
          title={settings.sortKeys ? 'Sorting keys alphabetically (Active)' : 'Sort keys alphabetically (A-Z)'}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>

        {/* Copy */}
        <button
          type="button"
          id="btn-copy-json"
          onClick={onCopy}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          title="Copy current JSON to clipboard"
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

        {/* Download */}
        <button
          type="button"
          id="btn-download-json"
          onClick={onDownload}
          className="p-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
          title="Download as data.json"
        >
          <Download className="w-3.5 h-3.5" />
        </button>

        {/* Clear */}
        <button
          type="button"
          id="btn-clear-editor"
          onClick={onClear}
          className="p-1.5 rounded-md bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-800 transition-colors"
          title="Clear editor"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
