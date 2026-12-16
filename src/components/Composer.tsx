import React, { useRef, useState } from 'react';
import {
  ArrowUp,
  FileText,
  Globe,
  Lightbulb,
  Mic,
  PanelRight,
  Plus,
  Square,
  X,
} from 'lucide-react';
import { Attachment } from '../types/chat';

interface ComposerProps {
  input: string;
  setInput: (val: string) => void;
  isStreaming: boolean;
  useSearch: boolean;
  setUseSearch: (v: boolean) => void;
  useReason: boolean;
  setUseReason: (v: boolean) => void;
  useCanvas: boolean;
  setUseCanvas: (v: boolean) => void;
  attachments: Attachment[];
  setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>;
  onSend: () => void;
  onStop: () => void;
  onOpenVoice: () => void;
}

export const Composer: React.FC<ComposerProps> = ({
  input,
  setInput,
  isStreaming,
  useSearch,
  setUseSearch,
  useReason,
  setUseReason,
  useCanvas,
  setUseCanvas,
  attachments,
  setAttachments,
  onSend,
  onStop,
  onOpenVoice,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isListening, setIsListening] = useState(false);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && (input.trim() || attachments.length > 0)) {
        onSend();
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const next: Attachment[] = [];
    for (const file of Array.from(files)) {
      const isImage = file.type.startsWith('image/');
      let previewUrl: string | undefined;
      let textContent: string | undefined;

      if (isImage) {
        previewUrl = URL.createObjectURL(file);
      } else if (file.size < 250_000) {
        try {
          textContent = await file.text();
        } catch {
          textContent = undefined;
        }
      }

      next.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        type: isImage ? 'image' : 'file',
        mimeType: file.type,
        size: file.size,
        previewUrl,
        textContent,
      });
    }
    setAttachments((prev) => [...prev, ...next]);
  };

  const toggleDictation = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onOpenVoice();
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    setIsListening(true);
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInput(input ? `${input} ${transcript}` : transcript);
      setIsListening(false);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const canSend = input.trim().length > 0 || attachments.length > 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-2">
      <div className="rounded-[28px] glass-elevated p-3 transition-all focus-within:ring-1 focus-within:ring-sky-400/50">
        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-2 px-1">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="relative flex items-center gap-2 rounded-2xl glass-pill p-1.5 pr-7 text-xs text-slate-800 dark:text-slate-100"
              >
                {att.type === 'image' && att.previewUrl ? (
                  <img src={att.previewUrl} alt={att.name} className="h-9 w-9 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15">
                    <FileText className="h-4 w-4 text-sky-400" />
                  </div>
                )}
                <span className="max-w-[130px] truncate">{att.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="absolute right-1.5 top-1.5 rounded-full p-0.5 text-slate-400 hover:bg-white/20 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask MahmudGPT anything..."
          className="w-full resize-none bg-transparent px-2 py-1.5 text-[15px] text-slate-900 placeholder-slate-500 outline-none dark:text-white dark:placeholder-slate-400"
        />

        {/* Toolbar */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach files or images"
              className="flex h-8 w-8 items-center justify-center rounded-full glass-pill text-slate-600 transition hover:scale-105 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setUseSearch(!useSearch)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                useSearch
                  ? 'bg-sky-500/20 text-sky-600 ring-1 ring-sky-400/50 dark:text-sky-300'
                  : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => setUseReason(!useReason)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                useReason
                  ? 'bg-violet-500/20 text-violet-600 ring-1 ring-violet-400/50 dark:text-violet-300'
                  : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Reason</span>
            </button>

            <button
              type="button"
              onClick={() => setUseCanvas(!useCanvas)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                useCanvas
                  ? 'bg-emerald-500/20 text-emerald-600 ring-1 ring-emerald-400/50 dark:text-emerald-300'
                  : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" />
              <span>Canvas</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleDictation}
              title="Voice dictation"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                title="Stop generating"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition hover:scale-105 dark:bg-white dark:text-slate-900"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSend}
                onClick={() => {
                  onSend();
                  if (textareaRef.current) textareaRef.current.style.height = 'auto';
                }}
                title="Send message"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  canSend
                    ? 'bg-slate-900 text-white hover:scale-105 dark:bg-white dark:text-slate-900 shadow-lg'
                    : 'bg-slate-900/20 text-slate-400 cursor-not-allowed dark:bg-white/10 dark:text-slate-500'
                }`}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
        MahmudGPT can make mistakes. Check important info.
      </p>
    </div>
  );
};
