import React from 'react';
import { ShieldCheck, Lock, WifiOff, EyeOff, CheckCircle2 } from 'lucide-react';

interface PrivacyBadgeProps {
  onClick?: () => void;
}

export const PrivacyBadge: React.FC<PrivacyBadgeProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      id="btn-privacy-badge"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all cursor-pointer"
      title="Click to view client-side privacy guarantee"
    >
      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
      <span className="hidden sm:inline">100% Client-Side</span>
      <span className="sm:hidden">Local</span>
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
    </button>
  );
};

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="modal-privacy-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="modal-privacy-card"
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl p-6 text-slate-800 dark:text-slate-200 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-md bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">100% Local & Private</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Zero data leaves your browser</p>
          </div>
        </div>

        <div className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300 mb-6">
          <div className="flex items-start gap-3 p-3 rounded-md bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
            <WifiOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white text-xs">Offline Capable</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                All parsing, validation, repair, and formatting happens inside your browser runtime. You can disconnect your network and JSON Doctor will still function completely.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-md bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
            <EyeOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white text-xs">No Server or Cloud Storage</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                No JSON payload, headers, keys, or telemetry are ever uploaded or transmitted to any remote servers, APIs, or database.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-md bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white text-xs">Safe for Sensitive Data</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Safe for proprietary configuration files, API tokens, enterprise payloads, and private customer JSON objects.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            id="btn-close-privacy-modal"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            Got it, thanks
          </button>
        </div>
      </div>
    </div>
  );
};
