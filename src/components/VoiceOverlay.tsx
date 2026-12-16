import React, { useState } from 'react';
import { Mic, MicOff, X } from 'lucide-react';

interface VoiceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptSend: (text: string) => void;
}

export const VoiceOverlay: React.FC<VoiceOverlayProps> = ({
  isOpen,
  onClose,
  onTranscriptSend,
}) => {
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState('Listening to you...');
  const [samplePrompt, setSamplePrompt] = useState('');

  if (!isOpen) return null;

  const triggerVoiceDemo = () => {
    const text = samplePrompt.trim() || 'Explain how Liquid Glass design creates depth without clutter.';
    setStatus('Processing...');
    setTimeout(() => {
      onTranscriptSend(text);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950/75 p-8 backdrop-blur-3xl animate-fade-up">
      <div className="flex w-full max-w-xl items-center justify-between">
        <span className="rounded-full glass-pill px-3.5 py-1.5 text-xs font-semibold text-white">
          MahmudGPT Voice
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full glass-pill p-2.5 text-white/80 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-8 text-center">
        <div
          onClick={triggerVoiceDemo}
          className={`h-44 w-44 cursor-pointer rounded-full liquid-orb transition-transform duration-500 ${
            muted ? 'opacity-50 scale-95' : 'animate-orb-pulse hover:scale-105'
          }`}
        />
        <div>
          <p className="text-lg font-medium text-white">{muted ? 'Microphone muted' : status}</p>
          <p className="mt-1 text-xs text-slate-300">
            Tap the orb or enter a quick voice prompt below
          </p>
        </div>

        <div className="flex w-full max-w-sm items-center gap-2 rounded-2xl glass-pill px-3 py-2">
          <input
            type="text"
            value={samplePrompt}
            onChange={(e) => setSamplePrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && triggerVoiceDemo()}
            placeholder="Speak or type a voice prompt..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={triggerVoiceDemo}
            className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-400"
          >
            Send
          </button>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className={`flex h-14 w-14 items-center justify-center rounded-full transition ${
            muted ? 'bg-rose-500 text-white' : 'glass-pill text-white hover:bg-white/20'
          }`}
        >
          {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/90 text-white hover:bg-rose-500"
        >
          <X className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
