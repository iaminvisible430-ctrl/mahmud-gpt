import React, { useState } from 'react';
import { Check, Code2, Copy, Download, Eye, X } from 'lucide-react';
import { CanvasState } from '../types/chat';

interface CanvasPanelProps {
  canvas: CanvasState;
  onChangeContent: (content: string) => void;
  onClose: () => void;
}

export const CanvasPanel: React.FC<CanvasPanelProps> = ({
  canvas,
  onChangeContent,
  onClose,
}) => {
  const isHtml = canvas.language.toLowerCase() === 'html' || canvas.language.toLowerCase() === 'svg';
  const [tab, setTab] = useState<'preview' | 'code'>(isHtml ? 'preview' : 'code');
  const [copied, setCopied] = useState(false);

  if (!canvas.isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(canvas.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const ext = canvas.language === 'python' ? 'py' : canvas.language === 'html' ? 'html' : 'txt';
    const blob = new Blob([canvas.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${canvas.title.toLowerCase().replace(/\s+/g, '-')}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="fixed inset-y-3 right-3 z-30 flex w-[92vw] flex-col rounded-3xl glass-elevated md:static md:inset-auto md:my-3 md:mr-3 md:w-[46%] lg:w-[44%] animate-fade-up">
      <div className="flex items-center justify-between border-b border-slate-900/10 px-4 py-3 dark:border-white/10">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {canvas.title}
          </h3>
          <span className="text-[11px] font-mono uppercase text-sky-500 dark:text-sky-400">
            {canvas.language}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isHtml && (
            <div className="flex rounded-xl glass-pill p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  tab === 'preview'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('code')}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  tab === 'code'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white/30 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title="Download file"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white/30 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close Canvas"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white/30 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-3">
        {tab === 'preview' && isHtml ? (
          <iframe
            title="Canvas Preview"
            sandbox="allow-scripts"
            srcDoc={canvas.content}
            className="h-full w-full rounded-2xl border border-slate-900/10 bg-slate-950 dark:border-white/10"
          />
        ) : (
          <textarea
            value={canvas.content}
            onChange={(e) => onChangeContent(e.target.value)}
            spellCheck={false}
            className="h-full w-full resize-none rounded-2xl border border-slate-900/10 bg-slate-950/90 p-4 font-mono text-[13px] leading-6 text-slate-100 outline-none dark:border-white/10"
          />
        )}
      </div>
    </aside>
  );
};
