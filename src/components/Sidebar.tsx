import React, { useState } from 'react';
import {
  Check,
  Edit3,
  MessageSquarePlus,
  PanelLeftClose,
  Pin,
  Search,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Conversation, GPTMode } from '../types/chat';
import { GPT_MODES } from '../lib/mahmudEngine';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeId: string | null;
  activeGptMode: string | null;
  userName: string;
  onSelectConversation: (id: string) => void;
  onNewChat: (gptModeId?: string) => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onOpenSettings: () => void;
  onSelectGptMode: (mode: GPTMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  activeId,
  activeGptMode,
  userName,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onTogglePin,
  onOpenSettings,
  onSelectGptMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showExplore, setShowExplore] = useState(false);

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinned = filtered.filter((c) => c.pinned);
  const unpinned = filtered.filter((c) => !c.pinned);

  const now = Date.now();
  const oneDay = 24 * 3600 * 1000;
  const today = unpinned.filter((c) => now - c.updatedAt < oneDay);
  const yesterday = unpinned.filter((c) => now - c.updatedAt >= oneDay && now - c.updatedAt < 2 * oneDay);
  const older = unpinned.filter((c) => now - c.updatedAt >= 2 * oneDay);

  const startEdit = (c: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditTitle(c.title);
  };

  const commitEdit = (id: string) => {
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const renderGroup = (label: string, items: Conversation[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="space-y-0.5">
          {items.map((c) => {
            const isActive = c.id === activeId;
            return (
              <div
                key={c.id}
                onClick={() => onSelectConversation(c.id)}
                className={`group relative flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm transition-all ${
                  isActive
                    ? 'glass-pill font-medium text-slate-900 dark:text-white'
                    : 'text-slate-700 hover:bg-white/40 dark:text-slate-300 dark:hover:bg-white/[0.06]'
                }`}
              >
                {editingId === c.id ? (
                  <div className="flex w-full items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit(c.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="w-full rounded-lg bg-white/60 px-2 py-0.5 text-xs text-slate-900 outline-none dark:bg-black/40 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => commitEdit(c.id)}
                      className="rounded p-1 text-emerald-500 hover:bg-white/20"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="truncate pr-2">{c.title}</span>
                    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        title={c.pinned ? 'Unpin' : 'Pin'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePin(c.id);
                        }}
                        className={`rounded-md p-1 hover:bg-white/30 dark:hover:bg-white/10 ${
                          c.pinned ? 'text-sky-400' : 'text-slate-400'
                        }`}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Rename"
                        onClick={(e) => startEdit(c, e)}
                        className="rounded-md p-1 text-slate-400 hover:bg-white/30 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(c.id);
                        }}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
      />
      <aside className="fixed inset-y-3 left-3 z-40 flex w-72 flex-col rounded-3xl glass-panel transition-all duration-300 md:static md:inset-auto md:my-3 md:ml-3 md:shrink-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full liquid-orb flex items-center justify-center">
              <span className="text-[11px] font-bold text-white drop-shadow">M</span>
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">
              MahmudGPT
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNewChat()}
              title="New chat (⌘K)"
              className="rounded-xl p-2 text-slate-600 transition hover:bg-white/40 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <MessageSquarePlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close sidebar"
              className="rounded-xl p-2 text-slate-600 transition hover:bg-white/40 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 pb-3">
          <div className="flex items-center gap-2 rounded-2xl glass-pill px-3 py-2">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Explore GPTs Toggle */}
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setShowExplore((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-white/40 dark:text-slate-200 dark:hover:bg-white/[0.06]"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              Explore MahmudGPTs
            </span>
            <span className="text-[10px] text-slate-400">{showExplore ? 'Hide' : '4'}</span>
          </button>

          {showExplore && (
            <div className="mt-1.5 space-y-1.5 rounded-2xl glass-pill p-2">
              {GPT_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectGptMode(mode)}
                  className={`flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition ${
                    activeGptMode === mode.id
                      ? 'bg-sky-500/15 ring-1 ring-sky-400/40'
                      : 'hover:bg-white/30 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div className={`mt-0.5 h-5 w-5 shrink-0 rounded-lg bg-gradient-to-br ${mode.accent}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900 dark:text-white">{mode.name}</div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {mode.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {renderGroup('Pinned', pinned)}
          {renderGroup('Today', today)}
          {renderGroup('Yesterday', yesterday)}
          {renderGroup('Previous 7 Days', older)}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              No matching conversations
            </div>
          )}
        </div>

        {/* Bottom User Profile */}
        <div className="border-t border-slate-900/10 p-3 dark:border-white/10">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full items-center justify-between rounded-2xl px-2.5 py-2 transition hover:bg-white/40 dark:hover:bg-white/[0.06]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-xs font-semibold text-white shadow">
                {userName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 text-left">
                <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {userName}
                </div>
                <div className="text-[10px] text-sky-600 dark:text-sky-400 font-medium">
                  MahmudGPT Plus
                </div>
              </div>
            </div>
            <Settings className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </aside>
    </>
  );
};
