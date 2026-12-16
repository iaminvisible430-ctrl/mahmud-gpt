import { Attachment, Citation, Conversation, GPTMode, ModelId, ModelOption } from '../types/chat';

export const MODELS: ModelOption[] = [
  {
    id: 'mahmud-4o',
    name: 'MahmudGPT-4o',
    tagline: 'Great for most tasks',
    badge: 'Flagship',
  },
  {
    id: 'mahmud-o3',
    name: 'MahmudGPT-o3',
    tagline: 'Uses advanced reasoning',
    badge: 'Reason',
    supportsReasoning: true,
  },
  {
    id: 'mahmud-4.5',
    name: 'MahmudGPT-4.5',
    tagline: 'Nuanced writing & emotional IQ',
    badge: 'Pro',
  },
  {
    id: 'mahmud-mini',
    name: 'MahmudGPT-Mini',
    tagline: 'Fastest for everyday coding & Q&A',
  },
];

export const GPT_MODES: GPTMode[] = [
  {
    id: 'code-architect',
    name: 'Code Architect',
    description: 'Full-stack TypeScript, React, Python & system design',
    accent: 'from-sky-400 to-indigo-500',
    systemHint: 'Focus on clean, production-ready architecture and code.',
  },
  {
    id: 'deep-research',
    name: 'Deep Research',
    description: 'Structured synthesis with multi-angle analysis & sources',
    accent: 'from-emerald-400 to-teal-500',
    systemHint: 'Provide thorough, citation-backed comparative analysis.',
  },
  {
    id: 'creative-studio',
    name: 'Creative Studio',
    description: 'Copywriting, storytelling, brand voice & UX microcopy',
    accent: 'from-fuchsia-400 to-rose-500',
    systemHint: 'Craft vivid, engaging, original prose.',
  },
  {
    id: 'data-analyst',
    name: 'Data Analyst',
    description: 'SQL, metrics modeling, tables & executive summaries',
    accent: 'from-amber-400 to-orange-500',
    systemHint: 'Break down metrics clearly with structured tables.',
  },
];

const now = Date.now();
const hour = 3600 * 1000;
const day = 24 * hour;

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-liquid-glass',
    title: 'Liquid Glass UI Architecture',
    model: 'mahmud-4o',
    createdAt: now - 2 * hour,
    updatedAt: now - 2 * hour,
    pinned: true,
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: 'What makes a Liquid Glass interface feel truly refined instead of cluttered?',
        createdAt: now - 2 * hour,
      },
      {
        id: 'm-2',
        role: 'assistant',
        model: 'mahmud-4o',
        createdAt: now - 2 * hour + 4000,
        content: `A refined **Liquid Glass** interface relies on optical restraint rather than heavy blur everywhere. Three principles keep it crisp and legible:

### 1. Specular Edge Discipline
Use a subtle \`1px\` top-edge highlight (\`rgba(255, 255, 255, 0.18)\` in dark mode) paired with a softer perimeter border. That single specular rim gives panels physical thickness without noisy drop shadows.

### 2. Layered Translucency Hierarchy
| Surface Layer | Backdrop Blur | Opacity | Role |
| :--- | :--- | :--- | :--- |
| **Ambient Canvas** | None | 100% | Soft radial light wells |
| **Sidebar / Nav** | \`28px\` | 56% | Persistent navigation |
| **Floating Composer** | \`36px\` | 68% | Primary focal control |
| **Active Pill / Chip** | \`18px\` | 12% | Interactive state |

### 3. Breathing Room & Contrast
Keep reading columns clean and unboxed so typography carries the hierarchy, reserving frosted glass surfaces for **navigation rails**, **floating composers**, and **user message bubbles**.`,
      },
    ],
  },
  {
    id: 'conv-react-perf',
    title: 'Streaming Markdown in React',
    model: 'mahmud-o3',
    createdAt: now - day - 3 * hour,
    updatedAt: now - day - 3 * hour,
    messages: [
      {
        id: 'm-3',
        role: 'user',
        content: 'Show me a lightweight React hook for smooth token streaming.',
        createdAt: now - day - 3 * hour,
      },
      {
        id: 'm-4',
        role: 'assistant',
        model: 'mahmud-o3',
        reasoningDurationSec: 4,
        reasoning: `1. Evaluated requestAnimationFrame vs setInterval for token batching.\n2. Chunking 2-4 characters per frame avoids React reconciliation bottlenecks while keeping 60fps scroll smoothness.\n3. Included an AbortController-style stop callback for immediate user interruption.`,
        createdAt: now - day - 3 * hour + 5000,
        content: `Here is a clean, zero-dependency React hook that streams text smoothly at 60fps with instant cancellation:

\`\`\`tsx
import { useState, useRef, useCallback } from 'react';

export function useTokenStream() {
  const [output, setOutput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const start = useCallback((fullText: string) => {
    stop();
    setOutput('');
    setIsStreaming(true);
    let cursor = 0;

    timerRef.current = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + 4);
      setOutput(fullText.slice(0, cursor));
      if (cursor >= fullText.length) stop();
    }, 16);
  }, [stop]);

  return { output, isStreaming, start, stop };
}
\`\`\`

Click **Open in Canvas** on the code block above to inspect or edit it side-by-side.`,
      },
    ],
  },
  {
    id: 'conv-launch-plan',
    title: 'MahmudGPT Launch Checklist',
    model: 'mahmud-4.5',
    createdAt: now - 4 * day,
    updatedAt: now - 4 * day,
    messages: [
      {
        id: 'm-5',
        role: 'user',
        content: 'Give me a concise launch checklist for our AI web app.',
        createdAt: now - 4 * day,
      },
      {
        id: 'm-6',
        role: 'assistant',
        model: 'mahmud-4.5',
        createdAt: now - 4 * day + 3000,
        content: `Here is a focused pre-launch checklist:

1. **Core UX**: Verify empty state, streaming stop button, keyboard shortcuts (\`⌘K\`), and mobile drawer responsiveness.
2. **State Resilience**: Confirm \`localStorage\` persistence for threads, active model, and theme preference.
3. **Edge Cases**: Test long code blocks, empty submissions, and file/image attachment previews.
4. **Deployment**: Run \`vite build\` cleanly with zero TypeScript errors and verify production routing on Vercel.`,
      },
    ],
  },
];

export interface EngineRequest {
  prompt: string;
  model: ModelId;
  useSearch: boolean;
  useReason: boolean;
  useCanvas: boolean;
  attachments?: Attachment[];
  customInstructions?: string;
  gptMode?: string;
}

export interface EngineResponse {
  content: string;
  reasoning?: string;
  reasoningDurationSec?: number;
  citations?: Citation[];
  canvasArtifact?: {
    title: string;
    language: string;
    content: string;
  };
}

export function generateMahmudResponse(req: EngineRequest): EngineResponse {
  const q = req.prompt.trim();
  const lower = q.toLowerCase();
  const shouldReason = req.useReason || req.model === 'mahmud-o3';

  const reasoning = shouldReason
    ? `1. Parsed intent: "${q.slice(0, 72)}${q.length > 72 ? '...' : ''}"\n2. Selected ${req.model} response strategy${req.useSearch ? ' with web grounding' : ''}${req.useCanvas ? ' + Canvas artifact generation' : ''}.\n3. Structured answer for clarity, actionable code/examples, and zero fluff.`
    : undefined;

  const citations: Citation[] | undefined = req.useSearch
    ? [
        {
          title: 'MDN Web Docs — Modern CSS Backdrop & Glassmorphism',
          domain: 'developer.mozilla.org',
          url: 'https://developer.mozilla.org',
        },
        {
          title: 'React 18 Concurrent Rendering & Patterns',
          domain: 'react.dev',
          url: 'https://react.dev',
        },
        {
          title: 'Vercel Frontend Deployment Best Practices',
          domain: 'vercel.com',
          url: 'https://vercel.com/docs',
        },
      ]
    : undefined;

  // Attachment-aware response
  if (req.attachments && req.attachments.length > 0) {
    const names = req.attachments.map((a) => `\`${a.name}\``).join(', ');
    const hasImage = req.attachments.some((a) => a.type === 'image');
    const textSnippet = req.attachments.find((a) => a.textContent)?.textContent;

    return {
      reasoning,
      reasoningDurationSec: shouldReason ? 3 : undefined,
      citations,
      content: `I've inspected your attached ${hasImage ? 'image and file' : 'file'} (${names}).

### Key Observations
- **Context Received**: ${req.attachments.length} attachment${req.attachments.length > 1 ? 's' : ''} loaded into the current thread.
${textSnippet ? `- **Preview Excerpt**:\n\`\`\`\n${textSnippet.slice(0, 320)}${textSnippet.length > 320 ? '\n...' : ''}\n\`\`\`\n` : ''}- **Prompt Goal**: ${q || 'Summarize and analyze the attachment.'}

Would you like me to transform this into a structured report, extract key data into a table, or open a code draft in **Canvas**?`,
    };
  }

  // Canvas / Web app / HTML / Code request
  if (
    req.useCanvas ||
    lower.includes('html') ||
    lower.includes('landing page') ||
    lower.includes('dashboard') ||
    lower.includes('component') ||
    lower.includes('code') ||
    lower.includes('react') ||
    lower.includes('python') ||
    lower.includes('script')
  ) {
    if (lower.includes('python')) {
      const pyCode = `from dataclasses import dataclass
from typing import List

@dataclass
class Message:
    role: str
    content: str

class MahmudGPTClient:
    def __init__(self, model: str = "mahmud-4o"):
        self.model = model
        self.history: List[Message] = []

    def ask(self, prompt: str) -> str:
        self.history.append(Message(role="user", content=prompt))
        reply = f"[{self.model}] Processed: {prompt}"
        self.history.append(Message(role="assistant", content=reply))
        return reply

if __name__ == "__main__":
    bot = MahmudGPTClient()
    print(bot.ask("${q.replace(/"/g, '\\"').slice(0, 48)}"))`;

      return {
        reasoning,
        reasoningDurationSec: shouldReason ? 4 : undefined,
        citations,
        content: `Here is a clean Python implementation tailored to your request:

\`\`\`python
${pyCode}
\`\`\`

You can copy this directly or click **Open in Canvas** to edit and refine it side-by-side.`,
        canvasArtifact: req.useCanvas
          ? { title: 'mahmud_client.py', language: 'python', content: pyCode }
          : undefined,
      };
    }

    const htmlCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      margin: 0; min-height: 100vh; display: grid; place-items: center;
      font-family: Inter, system-ui, sans-serif; color: #f8fafc;
      background: radial-gradient(circle at 20% 20%, #0ea5e933, transparent 45%),
                  radial-gradient(circle at 80% 80%, #8b5cf633, transparent 45%), #090d16;
    }
    .glass-card {
      width: min(440px, 90vw); padding: 28px; border-radius: 24px;
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(24px);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25);
    }
    .badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px;
      font-size: 12px; font-weight: 600; letter-spacing: 0.04em;
      background: rgba(56, 189, 248, 0.18); color: #7dd3fc;
      border: 1px solid rgba(56, 189, 248, 0.35);
    }
    h1 { margin: 14px 0 8px; font-size: 24px; }
    p { margin: 0; color: #cbd5e1; line-height: 1.6; font-size: 14px; }
  </style>
</head>
<body>
  <div class="glass-card">
    <span class="badge">MAHMUDGPT CANVAS</span>
    <h1>Liquid Glass Interactive Card</h1>
    <p>Built live in MahmudGPT Canvas with translucent depth, specular top-edge lighting, and responsive layout.</p>
  </div>
</body>
</html>`;

    return {
      reasoning,
      reasoningDurationSec: shouldReason ? 3 : undefined,
      citations,
      content: `I've drafted a **Liquid Glass** implementation for you. You can preview the rendered UI live in **Canvas**:

\`\`\`html
${htmlCode}
\`\`\`

Let me know if you want to add interactive controls, animations, or export it as a React component.`,
      canvasArtifact: {
        title: 'Liquid Glass Preview',
        language: 'html',
        content: htmlCode,
      },
    };
  }

  // Comparison / Table request
  if (lower.includes('compare') || lower.includes('vs') || lower.includes('table') || lower.includes('difference')) {
    return {
      reasoning,
      reasoningDurationSec: shouldReason ? 3 : undefined,
      citations,
      content: `Here is a structured breakdown for **${q}**:

| Dimension | Option A (Speed-First) | Option B (Depth-First) | Recommendation |
| :--- | :--- | :--- | :--- |
| **Latency** | Sub-second response | 2–5s reasoning pass | Speed-First for quick Q&A |
| **Accuracy** | High on direct facts | Very high on multi-step logic | Depth-First for architecture |
| **Best Use Case** | Drafting & UI iteration | Audits, math & debugging | Combine both via model switcher |

### Key Takeaway
Start with **MahmudGPT-4o** for rapid iteration, then switch to **MahmudGPT-o3** whenever you need multi-step verification.`,
    };
  }

  // Default intelligent ChatGPT-style response
  const modeNote = req.gptMode ? `\n\n> Active Mode: **${req.gptMode}**` : '';
  const customNote = req.customInstructions
    ? `\n\n*Tailored to your custom instructions.*`
    : '';

  return {
    reasoning,
    reasoningDurationSec: shouldReason ? 2 : undefined,
    citations,
    content: `Here is a clear, structured response to **"${q}"**:

### Core Breakdown
1. **Direct Answer**: We can approach this cleanly by separating the core goal from optional refinements so you get immediate momentum.
2. **Practical Next Steps**:
   - **Define the constraint**: Lock down the primary outcome you want first.
   - **Iterate in Canvas**: Use the **Canvas** toggle in the composer whenever you want side-by-side code or document editing.
   - **Verify with Reason**: Toggle **Reason** (or switch to \`MahmudGPT-o3\`) for step-by-step logic traces.${modeNote}${customNote}

What angle would you like to dive deeper into next?`,
  };
}
