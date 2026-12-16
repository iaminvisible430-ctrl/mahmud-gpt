export type ModelId = 'mahmud-4o' | 'mahmud-o3' | 'mahmud-4.5' | 'mahmud-mini';

export interface ModelOption {
  id: ModelId;
  name: string;
  tagline: string;
  badge?: string;
  supportsReasoning?: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  mimeType: string;
  size: number;
  previewUrl?: string;
  textContent?: string;
}

export interface Citation {
  title: string;
  domain: string;
  url: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  model?: ModelId;
  reasoning?: string;
  reasoningDurationSec?: number;
  attachments?: Attachment[];
  citations?: Citation[];
  feedback?: 'up' | 'down' | null;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: ModelId;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  gptMode?: string;
}

export interface GPTMode {
  id: string;
  name: string;
  description: string;
  accent: string;
  systemHint: string;
}

export interface CanvasState {
  isOpen: boolean;
  title: string;
  language: string;
  content: string;
  messageId?: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  customInstructions: string;
  userName: string;
  streamSpeed: 'fast' | 'natural';
  apiKey: string;
  apiBaseUrl: string;
  apiModel: string;
}
