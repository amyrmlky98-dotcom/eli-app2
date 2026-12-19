export type MessageRole = 'user' | 'model';

export type EliPersonaId =
  | 'normal'
  | 'psychologist'
  | 'doctor'
  | 'affectionate'
  | 'comfort'
  | 'teacher';

export interface CustomPersona {
  id: string;
  name: string;
  systemPrompt: string;
  createdAt: number;
}

export type ThemeMode = 'light' | 'dark';

export interface MemoryItem {
  id: string;
  text: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: string;
  personaId?: string;
  isStreaming?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  interactionId: string | null;
  personaId?: string;
  branchedFrom?: string;
  messages: ChatMessage[];
}

export interface AndroidSourceFile {
  path: string;
  name: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'javascript';
  description: string;
  content: string;
}
