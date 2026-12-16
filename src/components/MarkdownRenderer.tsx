import React, { useState } from 'react';
import { Check, Copy, PanelRightOpen } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  onOpenCanvas?: (title: string, language: string, code: string) => void;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, onOpenCanvas }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1800);
  };

  // Split by fenced code blocks ```lang ... ```
  const segments = content.split(/(```[\s\S]*?```)/g);

  const renderInline = (text: string): React.ReactNode[] => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="rounded-md bg-slate-900/10 px-1.5 py-0.5 font-mono text-[0.85em] text-sky-700 dark:bg-white/10 dark:text-sky-300"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={i} className="italic opacity-90">
            {part.slice(1, -1)}
          </em>
        );
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        return (
          <a
            key={i}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 underline decoration-sky-400/50 underline-offset-2 hover:text-sky-500 dark:text-sky-400"
          >
            {linkMatch[1]}
          </a>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const renderTextBlock = (block: string, blockIdx: number) => {
    const lines = block.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Blank line
      if (!line.trim()) {
        i++;
        continue;
      }

      // Headings
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`${blockIdx}-${i}`} className="mt-4 mb-1.5 text-base font-semibold text-slate-900 dark:text-white">
            {renderInline(line.slice(4))}
          </h3>
        );
        i++;
        continue;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`${blockIdx}-${i}`} className="mt-5 mb-2 text-lg font-semibold text-slate-900 dark:text-white">
            {renderInline(line.slice(3))}
          </h2>
        );
        i++;
        continue;
      }

      // Blockquote
      if (line.startsWith('> ')) {
        elements.push(
          <blockquote
            key={`${blockIdx}-${i}`}
            className="my-2.5 border-l-2 border-sky-400/60 bg-sky-500/5 py-1.5 pl-3.5 pr-3 text-sm text-slate-700 dark:text-slate-300 rounded-r-lg"
          >
            {renderInline(line.slice(2))}
          </blockquote>
        );
        i++;
        continue;
      }

      // Markdown Table
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].includes('|')) {
          tableLines.push(lines[i]);
          i++;
        }
        const parseRow = (row: string) =>
          row
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(tableLines[0]);
        const rows = tableLines.slice(2).map(parseRow);

        elements.push(
          <div key={`${blockIdx}-tbl-${i}`} className="my-3 overflow-x-auto rounded-2xl glass-pill">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-900/10 bg-white/30 dark:border-white/10 dark:bg-white/5">
                <tr>
                  {headers.map((h, hi) => (
                    <th key={hi} className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-100">
                      {renderInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/5 dark:divide-white/5">
                {rows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-white/20 dark:hover:bg-white/[0.03]">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3.5 py-2 text-slate-700 dark:text-slate-300">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Unordered list
      if (/^\s*[-*]\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        elements.push(
          <ul key={`${blockIdx}-ul-${i}`} className="my-2 space-y-1.5 pl-5 list-disc marker:text-sky-400">
            {items.map((item, idx) => (
              <li key={idx} className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        elements.push(
          <ol key={`${blockIdx}-ol-${i}`} className="my-2 space-y-1.5 pl-5 list-decimal marker:text-sky-400 marker:font-medium">
            {items.map((item, idx) => (
              <li key={idx} className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                {renderInline(item)}
              </li>
            ))}
          </ol>
        );
        continue;
      }

      // Normal paragraph
      elements.push(
        <p key={`${blockIdx}-p-${i}`} className="my-2 text-[15px] leading-7 text-slate-800 dark:text-slate-200">
          {renderInline(line)}
        </p>
      );
      i++;
    }

    return elements;
  };

  return (
    <div className="space-y-1">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() || 'code' : 'code';
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;

          return (
            <div
              key={idx}
              className="my-3 overflow-hidden rounded-2xl border border-slate-900/10 bg-slate-950/90 text-slate-100 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-black/60"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-slate-400">
                <span className="font-mono uppercase tracking-wider text-sky-300/90">{lang}</span>
                <div className="flex items-center gap-2">
                  {onOpenCanvas && (
                    <button
                      type="button"
                      onClick={() => onOpenCanvas(`${lang.toUpperCase()} Snippet`, lang, code)}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      <PanelRightOpen className="h-3.5 w-3.5" />
                      <span>Open in Canvas</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(code, idx)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        return <React.Fragment key={idx}>{renderTextBlock(segment, idx)}</React.Fragment>;
      })}
    </div>
  );
};
