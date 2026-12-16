import React, { useState } from 'react';
import { Key, Sliders, Trash2, User, X } from 'lucide-react';
import { AppSettings } from '../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onClearAllChats: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearAllChats,
}) => {
  const [tab, setTab] = useState<'general' | 'personalization' | 'api'>('general');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md animate-fade-up">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl glass-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-900/10 px-6 py-4 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            MahmudGPT Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/20 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row">
          {/* Tabs */}
          <div className="flex sm:w-44 sm:flex-col gap-1 border-b sm:border-b-0 sm:border-r border-slate-900/10 p-3 dark:border-white/10">
            <button
              type="button"
              onClick={() => setTab('general')}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                tab === 'general'
                  ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-white/20 dark:text-slate-300'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>General</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('personalization')}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                tab === 'personalization'
                  ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-white/20 dark:text-slate-300'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Personalization</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('api')}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                tab === 'api'
                  ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-white/20 dark:text-slate-300'
              }`}
            >
              <Key className="h-3.5 w-3.5" />
              <span>API Provider</span>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-5 space-y-4 text-sm">
            {tab === 'general' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Glass Theme</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Choose Obsidian Dark or Daylight Frosted Glass
                    </div>
                  </div>
                  <select
                    value={settings.theme}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, theme: e.target.value as 'dark' | 'light' })
                    }
                    className="rounded-xl glass-pill px-3 py-1.5 text-xs text-slate-900 outline-none dark:text-white"
                  >
                    <option value="dark">Obsidian Glass</option>
                    <option value="light">Daylight Glass</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Stream Cadence</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Token typing speed for responses
                    </div>
                  </div>
                  <select
                    value={settings.streamSpeed}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        streamSpeed: e.target.value as 'fast' | 'natural',
                      })
                    }
                    className="rounded-xl glass-pill px-3 py-1.5 text-xs text-slate-900 outline-none dark:text-white"
                  >
                    <option value="natural">Natural</option>
                    <option value="fast">Ultra Fast</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-rose-500">Clear All Chats</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Remove all saved threads from this browser
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllChats();
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </>
            )}

            {tab === 'personalization' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.userName}
                    onChange={(e) => onUpdateSettings({ ...settings, userName: e.target.value })}
                    className="w-full rounded-xl glass-pill px-3 py-2 text-xs text-slate-900 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Custom Instructions
                  </label>
                  <textarea
                    rows={4}
                    value={settings.customInstructions}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, customInstructions: e.target.value })
                    }
                    placeholder="How would you like MahmudGPT to respond?"
                    className="w-full resize-none rounded-xl glass-pill p-3 text-xs text-slate-900 outline-none dark:text-white"
                  />
                </div>
              </>
            )}

            {tab === 'api' && (
              <>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  MahmudGPT runs out-of-the-box with its built-in engine. Optionally connect any
                  OpenAI-compatible endpoint below (saved locally in your browser only).
                </p>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    API Base URL
                  </label>
                  <input
                    type="text"
                    value={settings.apiBaseUrl}
                    onChange={(e) => onUpdateSettings({ ...settings, apiBaseUrl: e.target.value })}
                    placeholder="https://api.openai.com/v1"
                    className="w-full rounded-xl glass-pill px-3 py-2 text-xs text-slate-900 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Model Name
                  </label>
                  <input
                    type="text"
                    value={settings.apiModel}
                    onChange={(e) => onUpdateSettings({ ...settings, apiModel: e.target.value })}
                    placeholder="gpt-4o-mini"
                    className="w-full rounded-xl glass-pill px-3 py-2 text-xs text-slate-900 outline-none dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    API Key (Optional)
                  </label>
                  <input
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => onUpdateSettings({ ...settings, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full rounded-xl glass-pill px-3 py-2 text-xs text-slate-900 outline-none dark:text-white"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
