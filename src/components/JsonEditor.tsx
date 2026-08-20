import React, { useRef, useEffect, useState } from 'react';
import {
  AlertTriangle,
  FileCode,
  UploadCloud,
  CornerDownRight,
  Wand2,
  WrapText,
  Hash,
} from 'lucide-react';
import { ValidationErrorDetail, EditorSettings } from '../types';
import { formatByteSize } from '../utils/jsonEngine';

interface JsonEditorProps {
  value: string;
  onChange: (val: string) => void;
  error?: ValidationErrorDetail;
  onQuickRepair?: () => void;
  settings: EditorSettings;
  onUpdateSettings: (settings: Partial<EditorSettings>) => void;
  onUploadFile: (file: File) => void;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({
  value,
  onChange,
  error,
  onQuickRepair,
  settings,
  onUpdateSettings,
  onUploadFile,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 });
  const [isDragging, setIsDragging] = useState(false);

  const lines = value.split('\n');
  const lineCount = Math.max(1, lines.length);

  // Sync scroll between textarea and line numbers
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Update cursor position
  const updateCursorPosition = () => {
    if (!textareaRef.current) return;
    const pos = textareaRef.current.selectionStart;
    const textBefore = value.slice(0, pos);
    const splitLines = textBefore.split('\n');
    const line = splitLines.length;
    const column = splitLines[splitLines.length - 1].length + 1;
    setCursorPos({ line, column });
  };

  // Handle Tab key inside textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const insertText = settings.indentSize === 'tab' ? '\t' : ' '.repeat(Number(settings.indentSize) || 2);

      const newValue = value.substring(0, start) + insertText + value.substring(end);
      onChange(newValue);

      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + insertText.length;
      }, 0);
    }
  };

  // Jump to error line
  const jumpToErrorLine = () => {
    if (!error || !textareaRef.current) return;
    const targetLine = error.line;
    let charPos = 0;
    for (let i = 0; i < targetLine - 1 && i < lines.length; i++) {
      charPos += lines[i].length + 1;
    }
    charPos += Math.min(error.column - 1, (lines[targetLine - 1] || '').length);

    textareaRef.current.focus();
    textareaRef.current.setSelectionRange(charPos, charPos);

    // Approximate scroll calculation
    const lineHeight = 21; // approximate px height per line
    textareaRef.current.scrollTop = Math.max(0, (targetLine - 5) * lineHeight);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onUploadFile(file);
    }
  };

  const byteSize = new TextEncoder().encode(value).length;

  return (
    <div
      id="json-editor-container"
      className="flex flex-col h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Editor Header / Controls Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <FileCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span className="font-medium text-slate-700 dark:text-slate-300">Input JSON</span>
          {error ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              Ln {error.line}, Col {error.column}
            </span>
          ) : value.trim() ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Valid
            </span>
          ) : (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Empty</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ wordWrap: !settings.wordWrap })}
            className={`px-1.5 py-1 rounded text-[11px] flex items-center gap-1 border transition-colors ${
              settings.wordWrap
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="Toggle word wrap"
          >
            <WrapText className="w-3 h-3" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ showLineNumbers: !settings.showLineNumbers })
            }
            className={`px-1.5 py-1 rounded text-[11px] flex items-center gap-1 border transition-colors ${
              settings.showLineNumbers
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
            title="Toggle line numbers"
          >
            <Hash className="w-3 h-3" />
            <span className="hidden sm:inline">Lines</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="relative flex-1 flex overflow-hidden font-mono text-sm leading-relaxed">
        {/* Line Numbers Gutter */}
        {settings.showLineNumbers && (
          <div
            ref={lineNumbersRef}
            aria-hidden="true"
            className="w-12 sm:w-14 py-3 bg-slate-50/80 dark:bg-slate-900/40 border-r border-slate-200 dark:border-slate-800/80 text-right pr-3 select-none text-slate-400 dark:text-slate-500 text-xs overflow-hidden shrink-0"
          >
            {Array.from({ length: lineCount }).map((_, index) => {
              const lineNum = index + 1;
              const isErrorLine = error && error.line === lineNum;
              const isCurrentLine = cursorPos.line === lineNum;

              return (
                <div
                  key={lineNum}
                  className={`h-[22px] flex items-center justify-end ${
                    isErrorLine
                      ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-500/10'
                      : isCurrentLine
                      ? 'text-slate-800 dark:text-slate-200 font-medium'
                      : ''
                  }`}
                >
                  {isErrorLine ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1 animate-ping"></span>
                  ) : null}
                  {lineNum}
                </div>
              );
            })}
          </div>
        )}

        {/* Textarea Area */}
        <div className="relative flex-1 h-full">
          <textarea
            ref={textareaRef}
            id="json-textarea-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyUp={updateCursorPosition}
            onClick={updateCursorPosition}
            onKeyDown={handleKeyDown}
            placeholder={`Paste raw, formatted, or broken JSON here...\n\nExample:\n{\n  "status": "online",\n  "count": 42\n}`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className={`w-full h-full p-3 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none resize-none font-mono text-xs sm:text-[13px] leading-[22px] ${
              settings.wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-x-auto'
            }`}
          />

          {/* Drag and drop overlay */}
          {isDragging && (
            <div className="absolute inset-0 bg-slate-900/80 dark:bg-slate-950/90 border-2 border-dashed border-indigo-400 rounded-lg flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-xs">
              <UploadCloud className="w-10 h-10 text-indigo-400 animate-bounce mb-2" />
              <p className="text-sm font-semibold text-white">Drop JSON file here</p>
              <p className="text-xs text-slate-300 mt-1">
                Supports .json, .txt or API payload files
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Inline Error Bar if syntax error present */}
      {error && (
        <div
          id="editor-error-toast"
          className="px-3 py-2 bg-rose-50 dark:bg-rose-950/80 border-t border-rose-200 dark:border-rose-500/30 flex items-center justify-between gap-2 text-xs text-rose-900 dark:text-rose-200"
        >
          <div className="flex items-center gap-2 truncate">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span className="font-mono font-semibold text-rose-700 dark:text-rose-300">
              Ln {error.line}, Col {error.column}:
            </span>
            <span className="truncate text-slate-700 dark:text-slate-200">{error.humanMessage}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="btn-jump-to-error"
              onClick={jumpToErrorLine}
              className="px-2 py-1 rounded bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700 flex items-center gap-1"
            >
              <CornerDownRight className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
              Jump
            </button>
            {onQuickRepair && (
              <button
                type="button"
                id="btn-quick-repair-toast"
                onClick={onQuickRepair}
                className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold flex items-center gap-1 shadow-xs"
              >
                <Wand2 className="w-3 h-3" />
                Repair
              </button>
            )}
          </div>
        </div>
      )}

      {/* Editor Status Bar */}
      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 select-none">
        <div className="flex items-center gap-3">
          <span>
            Ln <strong className="text-slate-800 dark:text-slate-200">{cursorPos.line}</strong>, Col{' '}
            <strong className="text-slate-800 dark:text-slate-200">{cursorPos.column}</strong>
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span>{value.length.toLocaleString()} chars</span>
          <span>•</span>
          <span>{formatByteSize(byteSize)}</span>
        </div>
      </div>
    </div>
  );
};
