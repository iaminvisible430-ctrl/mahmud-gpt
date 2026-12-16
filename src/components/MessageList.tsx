import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Edit2,
  FileText,
  Globe,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Volume2,
} from 'lucide-react';
import { Message } from '../types/chat';
import { MarkdownRenderer } from './MarkdownRenderer';

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
  onRegenerate: (messageId: string) => void;
  onFeedback: (messageId: string, feedback: 'up' | 'down') => void;
  onEditUserMessage: (messageId: string, newContent: string) => void;
  onOpenCanvas: (title: string, language: string, code: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isStreaming,
  onRegenerate,
  onFeedback,
  onEditUserMessage,
  onOpenCanvas,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({});
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/```[\s\S]*?```/g, 'Code block omitted.').replace(/[#*_`]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
      {messages.map((msg, idx) => {
        const isLast = idx === messages.length - 1;
        if (msg.role === 'user') {
          return (
            <div key={msg.id} className="group flex flex-col items-end animate-fade-up">
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mb-2 flex flex-wrap justify-end gap-2">
                  {msg.attachments.map((att) =>
                    att.type === 'image' && att.previewUrl ? (
                      <img
                        key={att.id}
                        src={att.previewUrl}
                        alt={att.name}
                        className="h-28 w-28 rounded-2xl object-cover border border-white/20 shadow-md"
                      />
                    ) : (
                      <div
                        key={att.id}
                        className="flex items-center gap-2 rounded-xl glass-pill px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <FileText className="h-3.5 w-3.5 text-sky-400" />
                        <span>{att.name}</span>
                      </div>
                    )
                  )}
                </div>
              )}

              {editingMsgId === msg.id ? (
                <div className="w-full max-w-xl rounded-3xl glass-elevated p-3">
                  <textarea
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    rows={3}
                    className="w-full resize-none bg-transparent text-sm text-slate-900 outline-none dark:text-white"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMsgId(null)}
                      className="rounded-xl px-3 py-1.5 text-xs text-slate-500 hover:bg-white/20 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editDraft.trim()) {
                          onEditUserMessage(msg.id, editDraft.trim());
                        }
                        setEditingMsgId(null);
                      }}
                      className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-400"
                    >
                      Save & Send
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative flex items-start gap-2 max-w-[85%]">
                  <button
                    type="button"
                    title="Edit message"
                    onClick={() => {
                      setEditingMsgId(msg.id);
                      setEditDraft(msg.content);
                    }}
                    className="mt-2 rounded-lg p-1.5 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-white/20 hover:text-slate-700 dark:hover:text-white"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <div className="rounded-3xl rounded-tr-lg glass-bubble-user px-4 py-3 text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
              )}
            </div>
          );
        }

        const reasoningOpen = expandedReasoning[msg.id] ?? false;

        return (
          <div key={msg.id} className="group flex items-start gap-3.5 animate-fade-up">
            <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full liquid-orb">
              <span className="text-[11px] font-bold text-white">M</span>
            </div>

            <div className="min-w-0 flex-1">
              {/* Reasoning Trace Accordion */}
              {msg.reasoning && (
                <div className="mb-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedReasoning((prev) => ({ ...prev, [msg.id]: !reasoningOpen }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl glass-pill px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  >
                    {reasoningOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 text-sky-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-sky-400" />
                    )}
                    <span>Thought for {msg.reasoningDurationSec || 3} seconds</span>
                  </button>
                  {reasoningOpen && (
                    <div className="mt-2 rounded-2xl glass-pill p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line font-mono">
                      {msg.reasoning}
                    </div>
                  )}
                </div>
              )}

              {/* Content */}
              <div className="text-slate-800 dark:text-slate-100">
                <MarkdownRenderer content={msg.content} onOpenCanvas={onOpenCanvas} />
                {isLast && isStreaming && (
                  <span className="ml-1 inline-block h-4 w-2 animate-pulse rounded-sm bg-sky-400 align-middle" />
                )}
              </div>

              {/* Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.citations.map((cit, ci) => (
                    <a
                      key={ci}
                      href={cit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl glass-pill px-2.5 py-1 text-[11px] text-slate-600 transition hover:text-sky-500 dark:text-slate-300 dark:hover:text-sky-300"
                    >
                      <Globe className="h-3 w-3 text-sky-400" />
                      <span className="max-w-[180px] truncate">{cit.domain}</span>
                    </a>
                  ))}
                </div>
              )}

              {/* Message Action Bar */}
              {(!isLast || !isStreaming) && msg.content && (
                <div className="mt-2 flex items-center gap-1 text-slate-400 opacity-80 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    title="Copy"
                    onClick={() => copyMessage(msg.id, msg.content)}
                    className="rounded-lg p-1.5 transition hover:bg-white/30 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {copiedId === msg.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Read aloud"
                    onClick={() => speakText(msg.content)}
                    className="rounded-lg p-1.5 transition hover:bg-white/30 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Good response"
                    onClick={() => onFeedback(msg.id, 'up')}
                    className={`rounded-lg p-1.5 transition hover:bg-white/30 dark:hover:bg-white/10 ${
                      msg.feedback === 'up' ? 'text-emerald-400' : 'hover:text-slate-700 dark:hover:text-white'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Bad response"
                    onClick={() => onFeedback(msg.id, 'down')}
                    className={`rounded-lg p-1.5 transition hover:bg-white/30 dark:hover:bg-white/10 ${
                      msg.feedback === 'down' ? 'text-rose-400' : 'hover:text-slate-700 dark:hover:text-white'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Regenerate"
                    onClick={() => onRegenerate(msg.id)}
                    className="rounded-lg p-1.5 transition hover:bg-white/30 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
