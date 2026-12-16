import React, { useEffect, useRef, useState } from 'react';
import { Code2, Compass, FileText, Lightbulb, Sparkles } from 'lucide-react';
import {
  AppSettings,
  Attachment,
  CanvasState,
  Conversation,
  GPTMode,
  Message,
  ModelId,
} from './types/chat';
import {
  GPT_MODES,
  INITIAL_CONVERSATIONS,
  generateMahmudResponse,
} from './lib/mahmudEngine';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MessageList } from './components/MessageList';
import { Composer } from './components/Composer';
import { CanvasPanel } from './components/CanvasPanel';
import { VoiceOverlay } from './components/VoiceOverlay';
import { SettingsModal } from './components/SettingsModal';

const STORAGE_CONVS = 'mahmudgpt_conversations_v1';
const STORAGE_SETTINGS = 'mahmudgpt_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  customInstructions: '',
  userName: 'Mahmud',
  streamSpeed: 'natural',
  apiKey: '',
  apiBaseUrl: 'https://api.openai.com/v1',
  apiModel: 'gpt-4o-mini',
};

const SUGGESTIONS = [
  {
    icon: Code2,
    label: 'Build a Liquid Glass UI card',
    prompt: 'Create a sleek Liquid Glass interactive HTML card component with preview',
    color: 'text-sky-400',
  },
  {
    icon: Lightbulb,
    label: 'Compare architectures',
    prompt: 'Compare MahmudGPT-4o vs MahmudGPT-o3 in a structured table',
    color: 'text-amber-400',
  },
  {
    icon: FileText,
    label: 'Write Python client',
    prompt: 'Write a clean Python client class for MahmudGPT',
    color: 'text-emerald-400',
  },
  {
    icon: Compass,
    label: 'Brainstorm SaaS ideas',
    prompt: 'Give me 3 high-impact AI SaaS product ideas for 2026',
    color: 'text-violet-400',
  },
];

export function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONVS);
      return saved ? JSON.parse(saved) : INITIAL_CONVERSATIONS;
    } catch {
      return INITIAL_CONVERSATIONS;
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const [tempMessages, setTempMessages] = useState<Message[]>([]);
  const [isTempChat, setIsTempChat] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>('mahmud-4o');
  const [activeGptMode, setActiveGptMode] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [useSearch, setUseSearch] = useState(false);
  const [useReason, setUseReason] = useState(false);
  const [useCanvas, setUseCanvas] = useState(false);

  const [isStreaming, setIsStreaming] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const [canvas, setCanvas] = useState<CanvasState>({
    isOpen: false,
    title: 'Canvas',
    language: 'html',
    content: '',
  });

  const streamTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync theme class
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist conversations & settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONVS, JSON.stringify(conversations));
    } catch {
      // ignore storage quota errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleNewChat();
      }
      if (e.key === 'Escape') {
        setVoiceOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;
  const currentMessages = isTempChat ? tempMessages : activeConversation?.messages || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentMessages.length, isStreaming]);

  const stopStreaming = () => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleNewChat = (gptModeId?: string) => {
    stopStreaming();
    setActiveId(null);
    setTempMessages([]);
    setIsTempChat(false);
    setActiveGptMode(gptModeId || null);
    setCanvas((c) => ({ ...c, isOpen: false }));
  };

  const streamAssistantReply = (
    targetConvId: string | null,
    isTemp: boolean,
    assistantMsgId: string,
    fullText: string
  ) => {
    stopStreaming();
    setIsStreaming(true);
    let cursor = 0;
    const step = settings.streamSpeed === 'fast' ? 14 : 6;

    streamTimerRef.current = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + step);
      const partial = fullText.slice(0, cursor);

      if (isTemp) {
        setTempMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, content: partial } : m))
        );
      } else if (targetConvId) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: partial } : m
                  ),
                }
              : c
          )
        );
      }

      if (cursor >= fullText.length) {
        stopStreaming();
      }
    }, 18);
  };

  const sendPrompt = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? input).trim();
    if (!text && attachments.length === 0) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: Date.now(),
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    const assistantMsgId = `a-${Date.now() + 1}`;
    const placeholderAssistant: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: Date.now() + 1,
      model: selectedModel,
    };

    setInput('');
    setAttachments([]);

    let targetConvId = activeId;

    if (isTempChat) {
      setTempMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    } else if (!targetConvId) {
      const newId = `conv-${Date.now()}`;
      const newConv: Conversation = {
        id: newId,
        title: text.slice(0, 42) || 'New Conversation',
        model: selectedModel,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        gptMode: activeGptMode || undefined,
        messages: [userMsg, placeholderAssistant],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(newId);
      targetConvId = newId;
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, userMsg, placeholderAssistant],
              }
            : c
        )
      );
    }

    // Optional live OpenAI-compatible API call if user configured an API key
    if (settings.apiKey.trim()) {
      try {
        const res = await fetch(`${settings.apiBaseUrl.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: settings.apiModel || 'gpt-4o-mini',
            messages: [
              ...(settings.customInstructions
                ? [{ role: 'system', content: settings.customInstructions }]
                : []),
              { role: 'user', content: text },
            ],
          }),
        });
        const data = await res.json();
        const apiReply = data?.choices?.[0]?.message?.content;
        if (apiReply) {
          streamAssistantReply(targetConvId, isTempChat, assistantMsgId, apiReply);
          return;
        }
      } catch {
        // Fallback smoothly to built-in MahmudGPT engine
      }
    }

    const modeObj = GPT_MODES.find((m) => m.id === activeGptMode);
    const result = generateMahmudResponse({
      prompt: text,
      model: selectedModel,
      useSearch,
      useReason,
      useCanvas,
      attachments: userMsg.attachments,
      customInstructions: settings.customInstructions,
      gptMode: modeObj?.name,
    });

    // Attach reasoning & citations immediately
    if (isTempChat) {
      setTempMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                reasoning: result.reasoning,
                reasoningDurationSec: result.reasoningDurationSec,
                citations: result.citations,
              }
            : m
        )
      );
    } else if (targetConvId) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        reasoning: result.reasoning,
                        reasoningDurationSec: result.reasoningDurationSec,
                        citations: result.citations,
                      }
                    : m
                ),
              }
            : c
        )
      );
    }

    if (result.canvasArtifact) {
      setCanvas({
        isOpen: true,
        title: result.canvasArtifact.title,
        language: result.canvasArtifact.language,
        content: result.canvasArtifact.content,
        messageId: assistantMsgId,
      });
    }

    streamAssistantReply(targetConvId, isTempChat, assistantMsgId, result.content);
  };

  const handleRegenerate = (assistantMsgId: string) => {
    const idx = currentMessages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;
    const prevUser = [...currentMessages.slice(0, idx)].reverse().find((m) => m.role === 'user');
    if (!prevUser) return;

    const result = generateMahmudResponse({
      prompt: prevUser.content,
      model: selectedModel,
      useSearch,
      useReason,
      useCanvas,
      customInstructions: settings.customInstructions,
    });
    streamAssistantReply(activeId, isTempChat, assistantMsgId, result.content);
  };

  const handleFeedback = (msgId: string, feedback: 'up' | 'down') => {
    if (isTempChat) {
      setTempMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, feedback: m.feedback === feedback ? null : feedback } : m))
      );
    } else if (activeId) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === msgId ? { ...m, feedback: m.feedback === feedback ? null : feedback } : m
                ),
              }
            : c
        )
      );
    }
  };

  const handleEditUserMessage = (msgId: string, newContent: string) => {
    sendPrompt(newContent);
  };

  const handleShare = () => {
    const transcript = currentMessages
      .map((m) => `${m.role === 'user' ? settings.userName : 'MahmudGPT'}: ${m.content}`)
      .join('\n\n');
    navigator.clipboard.writeText(transcript);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2200);
  };

  return (
    <div className="liquid-canvas flex h-screen w-screen overflow-hidden text-slate-900 dark:text-slate-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeId={activeId}
        activeGptMode={activeGptMode}
        userName={settings.userName}
        onSelectConversation={(id) => {
          stopStreaming();
          setIsTempChat(false);
          setActiveId(id);
        }}
        onNewChat={handleNewChat}
        onDeleteConversation={(id) => {
          setConversations((prev) => prev.filter((c) => c.id !== id));
          if (activeId === id) setActiveId(null);
        }}
        onRenameConversation={(id, title) =>
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)))
        }
        onTogglePin={(id) =>
          setConversations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
          )
        }
        onOpenSettings={() => setSettingsOpen(true)}
        onSelectGptMode={(mode: GPTMode) => handleNewChat(mode.id)}
      />

      {/* Main Chat Area */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <TopBar
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          isTempChat={isTempChat}
          onToggleTempChat={() => {
            setIsTempChat((v) => !v);
            setActiveId(null);
            setTempMessages([]);
          }}
          theme={settings.theme}
          onToggleTheme={() =>
            setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
          }
          onOpenVoice={() => setVoiceOpen(true)}
          onShareChat={handleShare}
          hasMessages={currentMessages.length > 0}
        />

        {shareToast && (
          <div className="absolute top-16 right-6 z-30 rounded-2xl glass-elevated px-4 py-2 text-xs font-medium text-emerald-500 animate-fade-up">
            Conversation copied to clipboard!
          </div>
        )}

        {/* Messages or Empty Welcome State */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {currentMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <div className="mb-6 h-16 w-16 rounded-full liquid-orb animate-orb-float flex items-center justify-center">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {isTempChat ? 'Temporary Chat' : 'What can I help with?'}
              </h1>
              {activeGptMode && (
                <div className="mt-2 rounded-full glass-pill px-3 py-1 text-xs font-medium text-sky-500 dark:text-sky-300">
                  Mode: {GPT_MODES.find((m) => m.id === activeGptMode)?.name}
                </div>
              )}
              <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {isTempChat
                  ? 'This chat will not appear in your history or use saved memory.'
                  : 'Ask anything, explore code in Canvas, or switch models anytime.'}
              </p>

              <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => sendPrompt(s.prompt)}
                      className="flex items-center gap-3 rounded-2xl glass-pill p-3.5 text-left text-sm transition hover:scale-[1.01] hover:bg-white/60 dark:hover:bg-white/10"
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${s.color}`} />
                      <span className="text-slate-700 dark:text-slate-200 font-medium">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <MessageList
              messages={currentMessages}
              isStreaming={isStreaming}
              onRegenerate={handleRegenerate}
              onFeedback={handleFeedback}
              onEditUserMessage={handleEditUserMessage}
              onOpenCanvas={(title, language, content) =>
                setCanvas({ isOpen: true, title, language, content })
              }
            />
          )}
        </div>

        <Composer
          input={input}
          setInput={setInput}
          isStreaming={isStreaming}
          useSearch={useSearch}
          setUseSearch={setUseSearch}
          useReason={useReason}
          setUseReason={setUseReason}
          useCanvas={useCanvas}
          setUseCanvas={setUseCanvas}
          attachments={attachments}
          setAttachments={setAttachments}
          onSend={() => sendPrompt()}
          onStop={stopStreaming}
          onOpenVoice={() => setVoiceOpen(true)}
        />
      </main>

      <CanvasPanel
        canvas={canvas}
        onChangeContent={(content) => setCanvas((c) => ({ ...c, content }))}
        onClose={() => setCanvas((c) => ({ ...c, isOpen: false }))}
      />

      <VoiceOverlay
        isOpen={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onTranscriptSend={(txt) => sendPrompt(txt)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        onClearAllChats={() => {
          setConversations([]);
          setActiveId(null);
        }}
      />
    </div>
  );
}

export default App;
