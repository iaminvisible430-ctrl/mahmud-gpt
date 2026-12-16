import React, { useState, useRef, useEffect } from 'react';
import {
  AudioLines,
  Check,
  ChevronDown,
  EyeOff,
  Moon,
  PanelLeftOpen,
  Share2,
  Sparkles,
  Sun,
} from 'lucide-react';
import { MODELS } from '../lib/mahmudEngine';
import { ModelId } from '../types/chat';

interface TopBarProps {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  selectedModel: ModelId;
  onSelectModel: (model: ModelId) => void;
  isTempChat: boolean;
  onToggleTempChat: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenVoice: () => void;
  onShareChat: () => void;
  hasMessages: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  sidebarOpen,
  onOpenSidebar,
  selectedModel,
  onSelectModel,
  isTempChat,
  onToggleTempChat,
  theme,
  onToggleTheme,
  onOpenVoice,
  onShareChat,
  hasMessages,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const currentModel = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  return (
    <header className="relative z-20 flex items-center justify-between px-4 pt-3 pb-2">
      <div className="flex items-center gap-2">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            title="Open sidebar"
            className="rounded-2xl glass-pill p-2.5 text-slate-700 transition hover:scale-[1.03] dark:text-slate-200"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        {/* Model Switcher */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2 rounded-2xl glass-pill px-3.5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-white/60 dark:text-white dark:hover:bg-white/10"
          >
            <span>{currentModel.name}</span>
            {currentModel.badge && (
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-300">
                {currentModel.badge}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-2xl glass-elevated p-1.5 shadow-2xl animate-fade-up">
              {MODELS.map((m) => {
                const active = m.id === selectedModel;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectModel(m.id);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? 'bg-sky-500/15 text-slate-900 dark:text-white'
                        : 'text-slate-700 hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/[0.07]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                        <span>{m.name}</span>
                      </div>
                      <div className="mt-0.5 pl-5 text-xs text-slate-500 dark:text-slate-400">
                        {m.tagline}
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 text-sky-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Action Pills */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTempChat}
          title="Temporary Chat (not saved to history)"
          className={`flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-medium transition ${
            isTempChat
              ? 'bg-amber-500/20 text-amber-600 ring-1 ring-amber-400/50 dark:text-amber-300'
              : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <EyeOff className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{isTempChat ? 'Temporary' : 'Temp Chat'}</span>
        </button>

        {hasMessages && (
          <button
            type="button"
            onClick={onShareChat}
            title="Share chat"
            className="flex items-center gap-1.5 rounded-2xl glass-pill px-3 py-2 text-xs font-medium text-slate-700 transition hover:scale-[1.02] dark:text-slate-200"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenVoice}
          title="Voice Mode"
          className="flex items-center gap-1.5 rounded-2xl glass-pill px-3 py-2 text-xs font-medium text-slate-700 transition hover:scale-[1.02] dark:text-slate-200"
        >
          <AudioLines className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden sm:inline">Voice</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Daylight Glass' : 'Switch to Obsidian Glass'}
          className="rounded-2xl glass-pill p-2 text-slate-700 transition hover:scale-[1.03] dark:text-slate-200"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-600" />}
        </button>
      </div>
    </header>
  );
};
