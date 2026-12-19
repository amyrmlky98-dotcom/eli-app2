import {
  ArrowUp,
  Check,
  ChevronDown,
  GitBranch,
  Menu,
  MessageSquarePlus,
  Square,
  WandSparkles,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent} from 'react';
import {CinematicWelcome} from './components/CinematicWelcome';
import {EliAvatar} from './components/EliAvatar';
import {MessageBubble} from './components/MessageBubble';
import {PersonaIcon} from './components/PersonaIcon';
import {SavedChatsPanel} from './components/SavedChatsPanel';
import {ELI_PERSONAS, getPersonaById} from './data/personas';
import {streamEliChat} from './services/eliChatClient';
import type {ChatMessage, ChatSession, CustomPersona, EliPersonaId, MemoryItem, ThemeMode} from './types/chat';

const SESSIONS_STORAGE_KEY = 'eli_saved_sessions_v1';
const ACTIVE_SESSION_STORAGE_KEY = 'eli_active_session_id_v1';
const CUSTOM_PERSONAS_STORAGE_KEY = 'eli_custom_personas_v1';
const MEMORIES_STORAGE_KEY = 'eli_memories_v1';
const THEME_STORAGE_KEY = 'eli_theme_v1';

function formatPersianTime(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  }
}

function createEmptySession(personaId: string = 'normal'): ChatSession {
  return {
    id: crypto.randomUUID(),
    title: 'گفتگوی جدید',
    updatedAt: Date.now(),
    interactionId: null,
    personaId,
    messages: [],
  };
}

function loadThemeMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadCustomPersonas(): CustomPersona[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PERSONAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomPersona =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.systemPrompt === 'string',
    );
  } catch {
    return [];
  }
}

function loadSavedSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is ChatSession => Boolean(item) && typeof item.id === 'string' && Array.isArray(item.messages))
      .map((item) => ({
        id: item.id,
        title: typeof item.title === 'string' ? item.title : 'گفتگو',
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
        interactionId: typeof item.interactionId === 'string' ? item.interactionId : null,
        personaId: typeof item.personaId === 'string' ? item.personaId : 'normal',
        branchedFrom: typeof item.branchedFrom === 'string' ? item.branchedFrom : undefined,
        messages: item.messages.map((m) => ({...m, isStreaming: false})),
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function loadMemories(): MemoryItem[] {
  try {
    const raw = localStorage.getItem(MEMORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MemoryItem =>
        Boolean(item) && typeof item.id === 'string' && typeof item.text === 'string',
    );
  } catch {
    return [];
  }
}

function getInitialState(): {
  sessions: ChatSession[];
  activeSession: ChatSession;
  customPersonas: CustomPersona[];
  memories: MemoryItem[];
  themeMode: ThemeMode;
} {
  const sessions = loadSavedSessions();
  const customPersonas = loadCustomPersonas();
  const memories = loadMemories();
  const themeMode = loadThemeMode();

  return {
    sessions,
    activeSession: createEmptySession('normal'),
    customPersonas,
    memories,
    themeMode,
  };
}

export default function App() {
  const initialState = useMemo(() => getInitialState(), []);
  const [savedSessions, setSavedSessions] = useState<ChatSession[]>(initialState.sessions);
  const [session, setSession] = useState<ChatSession>(initialState.activeSession);
  const [customPersonas, setCustomPersonas] = useState<CustomPersona[]>(initialState.customPersonas);
  const [memories, setMemories] = useState<MemoryItem[]>(initialState.memories);
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialState.themeMode);
  const [hasEntered, setHasEntered] = useState(false);
  const [isWelcomeExiting, setIsWelcomeExiting] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMenuDrawerOpen, setIsMenuDrawerOpen] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [branchModal, setBranchModal] = useState<{
    status: 'branching' | 'done';
    widthClass: string;
  } | null>(null);

  const chatScrollRef = useRef<HTMLElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollInstantRef = useRef(true);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const modelMenuRef = useRef<HTMLDivElement | null>(null);
  const branchTimersRef = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage error
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PERSONAS_STORAGE_KEY, JSON.stringify(customPersonas));
    } catch {
      // Ignore storage error
    }
  }, [customPersonas]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORIES_STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // Ignore storage error
    }
  }, [memories]);

  useEffect(() => {
    return () => {
      branchTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (!isModelMenuOpen) return;
    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModelMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isModelMenuOpen]);

  useEffect(() => {
    if (session.messages.length === 0) return;

    setSavedSessions((prev) => {
      const cleanSession: ChatSession = {
        ...session,
        messages: session.messages.map((m) => ({...m, isStreaming: false})),
      };
      const exists = prev.some((s) => s.id === session.id);
      const next = exists
        ? prev.map((s) => (s.id === session.id ? cleanSession : s))
        : [cleanSession, ...prev];
      return next.sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, [session]);

  useEffect(() => {
    if (isStreaming) return;
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(savedSessions));
      localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, session.id);
    } catch {
      // Ignore storage quota errors
    }
  }, [savedSessions, session.id, isStreaming]);

  useEffect(() => {
    if (!hasEntered || session.messages.length === 0) return;

    const scrollToBottom = () => {
      const container = chatScrollRef.current;
      if (shouldScrollInstantRef.current || isStreaming) {
        if (container) {
          container.scrollTop = container.scrollHeight;
        } else {
          messagesEndRef.current?.scrollIntoView({behavior: 'auto'});
        }
        shouldScrollInstantRef.current = false;
      } else {
        messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
      }
    };

    const rafId = window.requestAnimationFrame(scrollToBottom);
    return () => window.cancelAnimationFrame(rafId);
  }, [hasEntered, session.id, session.messages, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [inputText]);

  const stopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setSession((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.isStreaming ? {...m, isStreaming: false} : m)),
    }));
  }, []);

  const handleNewChat = useCallback(() => {
    stopStreaming();
    const fresh = createEmptySession('normal');
    setSession(fresh);
    setInputText('');
    setIsMenuDrawerOpen(false);
    setIsModelMenuOpen(false);
    setIsWelcomeExiting(false);
    setHasEntered(false);
  }, [stopStreaming]);

  const handleSelectSession = useCallback(
    (id: string) => {
      if (id === session.id) return;
      stopStreaming();
      const target = savedSessions.find((s) => s.id === id);
      if (target) {
        shouldScrollInstantRef.current = true;
        setSession({...target, messages: target.messages.map((m) => ({...m, isStreaming: false}))});
      }
    },
    [savedSessions, session.id, stopStreaming],
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      if (id === session.id) {
        stopStreaming();
      }
      setSavedSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== id);
        if (id === session.id) {
          shouldScrollInstantRef.current = true;
          const nextActive = remaining[0] ?? createEmptySession('normal');
          setSession(nextActive);
        }
        try {
          localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(remaining));
        } catch {
          // Ignore storage error
        }
        return remaining;
      });
    },
    [session.id, stopStreaming],
  );

  const handleClearAllSessions = useCallback(() => {
    stopStreaming();
    setSavedSessions([]);
    const fresh = createEmptySession();
    setSession(fresh);
    try {
      localStorage.removeItem(SESSIONS_STORAGE_KEY);
      localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, fresh.id);
    } catch {
      // Ignore storage error
    }
  }, [stopStreaming]);

  const handleSelectPersona = useCallback(
    (personaId: string) => {
      if (isStreaming || (session.personaId ?? 'normal') === personaId) return;
      setSession((prev) => ({
        ...prev,
        personaId,
        interactionId: null,
      }));
    },
    [isStreaming, session.personaId],
  );

  const handleCreateCustomPersona = useCallback(
    (name: string, systemPrompt: string) => {
      const created: CustomPersona = {
        id: `custom-${crypto.randomUUID()}`,
        name,
        systemPrompt,
        createdAt: Date.now(),
      };
      setCustomPersonas((prev) => [created, ...prev]);
      stopStreaming();
      setSession((prev) => ({
        ...prev,
        personaId: created.id,
        interactionId: null,
      }));
    },
    [stopStreaming],
  );

  const handleDeleteCustomPersona = useCallback(
    (id: string) => {
      setCustomPersonas((prev) => prev.filter((p) => p.id !== id));
      if (session.personaId === id) {
        setSession((prev) => ({
          ...prev,
          personaId: 'normal',
          interactionId: null,
        }));
      }
    },
    [session.personaId],
  );

  const handleAddMemory = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMemories((prev) => [
      {id: crypto.randomUUID(), text: trimmed, createdAt: Date.now()},
      ...prev,
    ]);
  }, []);

  const handleDeleteMemory = useCallback((id: string) => {
    setMemories((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const streamConversationTurn = useCallback(
    async (
      promptText: string,
      priorMessages: ChatMessage[],
      previousInteractionId: string | null,
      replaceUserMsg?: ChatMessage,
    ) => {
      const trimmed = promptText.trim();
      if (!trimmed || isStreaming) return;

      const userMsgId = replaceUserMsg ? replaceUserMsg.id : crypto.randomUUID();
      const botMsgId = crypto.randomUUID();
      const nowTime = formatPersianTime();
      const activeId = session.personaId ?? 'normal';
      const customPersona = customPersonas.find((p) => p.id === activeId);

      const historyPayload = priorMessages
        .filter((m) => !m.isError && m.text.trim().length > 0)
        .map((m) => ({role: m.role, text: m.text}));

      const userMessage: ChatMessage = replaceUserMsg
        ? {...replaceUserMsg, text: trimmed, timestamp: nowTime}
        : {
            id: userMsgId,
            role: 'user',
            text: trimmed,
            timestamp: nowTime,
          };

      const botPlaceholder: ChatMessage = {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: nowTime,
        personaId: activeId,
        isStreaming: true,
      };

      setSession((prev) => ({
        ...prev,
        title: priorMessages.length === 0 && !prev.branchedFrom ? trimmed.slice(0, 36) : prev.title,
        updatedAt: Date.now(),
        interactionId: previousInteractionId,
        messages: [...priorMessages, userMessage, botPlaceholder],
      }));

      setIsStreaming(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await streamEliChat({
          message: trimmed,
          history: historyPayload,
          personaId: customPersona ? 'normal' : activeId,
          customSystemPrompt: customPersona ? customPersona.systemPrompt : undefined,
          memories: memories.length > 0 ? memories.map((m) => m.text) : undefined,
          signal: controller.signal,
          onDelta: (chunk) => {
            setSession((prev) => ({
              ...prev,
              updatedAt: Date.now(),
              messages: prev.messages.map((m) =>
                m.id === botMsgId ? {...m, text: m.text + chunk} : m,
              ),
            }));
          },
        });

        setSession((prev) => ({
          ...prev,
          updatedAt: Date.now(),
          messages: prev.messages.map((m) =>
            m.id === botMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  text: m.text.trim().length > 0 ? m.text : 'پاسخی دریافت نشد. لطفاً دوباره بپرسید.',
                }
              : m,
          ),
        }));
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setSession((prev) => ({
            ...prev,
            messages: prev.messages.map((m) =>
              m.id === botMsgId ? {...m, isStreaming: false} : m,
            ),
          }));
        } else {
          const errorText =
            err instanceof Error && err.message
              ? err.message
              : 'متأسفانه خطایی در ارتباط رخ داد. لطفاً دوباره تلاش کنید.';
          setSession((prev) => ({
            ...prev,
            messages: prev.messages.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    text: errorText,
                    isStreaming: false,
                    isError: true,
                  }
                : m,
            ),
          }));
        }
      } finally {
        abortControllerRef.current = null;
        setIsStreaming(false);
      }
    },
    [customPersonas, isStreaming, memories, session.personaId],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isStreaming) return;
      setInputText('');
      await streamConversationTurn(trimmed, session.messages, session.interactionId);
    },
    [isStreaming, session.interactionId, session.messages, streamConversationTurn],
  );

  const handleEditUserMessage = useCallback(
    (messageId: string, newText: string) => {
      if (isStreaming) return;
      const idx = session.messages.findIndex((m) => m.id === messageId && m.role === 'user');
      if (idx === -1) return;

      const priorMessages = session.messages.slice(0, idx);
      const targetMsg = session.messages[idx];
      void streamConversationTurn(newText, priorMessages, null, targetMsg);
    },
    [isStreaming, session.messages, streamConversationTurn],
  );

  const handleBranchAtMessage = useCallback(
    (messageId: string) => {
      if (isStreaming || branchModal) return;
      const idx = session.messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;

      branchTimersRef.current.forEach((id) => window.clearTimeout(id));
      branchTimersRef.current = [];

      const slicedMessages = session.messages.slice(0, idx + 1).map((m) => ({
        ...m,
        id: crypto.randomUUID(),
        isStreaming: false,
      }));

      const parentTitle = session.title.replace(/^شاخه:\s*/, '');
      const branchedSession: ChatSession = {
        id: crypto.randomUUID(),
        title: `شاخه: ${parentTitle}`.slice(0, 42),
        updatedAt: Date.now(),
        interactionId: null,
        personaId: session.personaId ?? 'normal',
        branchedFrom: parentTitle,
        messages: slicedMessages,
      };

      setBranchModal({status: 'branching', widthClass: 'w-[12%]'});

      const t1 = window.setTimeout(() => {
        setBranchModal({status: 'branching', widthClass: 'w-[48%]'});
      }, 90);

      const t2 = window.setTimeout(() => {
        setBranchModal({status: 'branching', widthClass: 'w-[82%]'});
      }, 360);

      const t3 = window.setTimeout(() => {
        setBranchModal({status: 'branching', widthClass: 'w-full'});
        setSavedSessions((prev) => [branchedSession, ...prev]);
        setSession(branchedSession);
      }, 680);

      const t4 = window.setTimeout(() => {
        setBranchModal({status: 'done', widthClass: 'w-full'});
      }, 980);

      const t5 = window.setTimeout(() => {
        setBranchModal(null);
        textareaRef.current?.focus();
      }, 1850);

      branchTimersRef.current = [t1, t2, t3, t4, t5];
    },
    [branchModal, isStreaming, session.messages, session.personaId, session.title],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && inputText.trim()) {
        void sendMessage(inputText);
      }
    }
  };

  const handleRetryLast = () => {
    if (isStreaming || session.messages.length < 2) return;
    const lastIdx = session.messages.length - 1;
    const lastBot = session.messages[lastIdx];
    const lastUser = session.messages[lastIdx - 1];
    if (lastBot.isError && lastUser?.role === 'user') {
      const priorMessages = session.messages.slice(0, lastIdx - 1);
      void streamConversationTurn(lastUser.text, priorMessages, null, lastUser);
    }
  };

  const hasMessages = session.messages.length > 0;
  const canSend = inputText.trim().length > 0 && !isStreaming;
  const activeCustomPersona = customPersonas.find((p) => p.id === session.personaId);
  const activeBuiltInPersona = getPersonaById(session.personaId);

  const activeDisplay = activeCustomPersona
    ? {
        id: activeCustomPersona.id,
        label: activeCustomPersona.name,
        iconBgClass: 'bg-amber-tint',
        iconColorClass: 'text-amber-warm',
        greetingTitle: `من الی‌ام (${activeCustomPersona.name}) ✨`,
        greetingSubtitle: 'هوش مصنوعی دلخواهت آماده گفتگوئه؛ هر چی دوست داری بگو تا دقیقاً همون مدلی راهنماییت کنم.',
      }
    : activeBuiltInPersona;

  const handleEnterFromWelcome = useCallback(() => {
    if (isWelcomeExiting) return;
    setIsWelcomeExiting(true);
    window.setTimeout(() => {
      setHasEntered(true);
      setIsWelcomeExiting(false);
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 150);
    }, 380);
  }, [isWelcomeExiting]);

  if (!hasEntered) {
    return (
      <CinematicWelcome
        selectedPersonaId={session.personaId ?? 'normal'}
        isExiting={isWelcomeExiting}
        onSelectPersona={(id: EliPersonaId) => handleSelectPersona(id)}
        onEnter={handleEnterFromWelcome}
      />
    );
  }

  return (
    <div className="animate-eli-cinema-in h-dvh w-full bg-canvas text-espresso flex overflow-hidden select-none sm:select-text">
      {/* Three-Line Slide-Over Menu Drawer (Settings at top corner + Memory + Custom AI + Recent Chats) */}
      {isMenuDrawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="animate-eli-drawer-in w-[308px] max-w-[86vw] h-full bg-sidebar border-e border-border-warm shadow-2xl z-10">
            <SavedChatsPanel
              sessions={savedSessions}
              activeSessionId={session.id}
              activePersonaId={activeDisplay.id}
              customPersonas={customPersonas}
              memories={memories}
              themeMode={themeMode}
              onSelectSession={handleSelectSession}
              onNewChat={handleNewChat}
              onDeleteSession={handleDeleteSession}
              onClearAll={handleClearAllSessions}
              onCreateCustomPersona={handleCreateCustomPersona}
              onSelectCustomPersona={handleSelectPersona}
              onDeleteCustomPersona={handleDeleteCustomPersona}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
              onChangeTheme={setThemeMode}
              onCloseDrawer={() => setIsMenuDrawerOpen(false)}
            />
          </div>
          <button
            type="button"
            className="flex-1 bg-black/45 backdrop-blur-xs cursor-pointer"
            onClick={() => setIsMenuDrawerOpen(false)}
            aria-label="بستن منو"
          />
        </div>
      )}

      {/* Main Native-App Chat Shell */}
      <div className="flex-1 min-w-0 h-full flex flex-col">
        {/* Clean Single-Row Native App Bar */}
        <header className="shrink-0 pt-[env(safe-area-inset-top)] border-b border-border-warm/80 bg-canvas/92 backdrop-blur-md z-20">
          <div className="w-full max-w-2xl mx-auto h-14 px-2.5 sm:px-4 flex items-center justify-between gap-2">
            {/* Three-Line Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuDrawerOpen(true)}
              className="min-h-[44px] min-w-[44px] rounded-2xl flex items-center justify-center text-espresso hover:bg-sand active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="باز کردن منو و تنظیمات"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Centered Native Model Picker Pill */}
            <div className="min-w-0" ref={modelMenuRef}>
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => setIsModelMenuOpen((prev) => !prev)}
                aria-expanded={isModelMenuOpen}
                aria-haspopup="dialog"
                className="min-h-[40px] max-w-full inline-flex items-center gap-2 ps-2 pe-3 py-1 rounded-2xl bg-surface/90 hover:bg-sand border border-border-warm shadow-2xs text-xs font-bold text-espresso active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${activeDisplay.iconBgClass} ${activeDisplay.iconColorClass}`}
                >
                  <PersonaIcon personaId={activeDisplay.id} className="w-3.5 h-3.5" />
                </span>
                <span className="max-w-[160px] sm:max-w-[210px] truncate">{activeDisplay.label}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-taupe transition-transform duration-150 shrink-0 ${
                    isModelMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* New Chat Icon Button */}
            <button
              type="button"
              onClick={handleNewChat}
              className="min-h-[44px] min-w-[44px] rounded-2xl flex items-center justify-center text-espresso hover:bg-sand active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="گفتگوی جدید"
              title="گفتگوی جدید"
            >
              <MessageSquarePlus className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Chat Feed */}
        <main ref={chatScrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <div className="w-full max-w-2xl mx-auto min-h-full px-3.5 sm:px-5 py-4 flex flex-col">
            {!hasMessages ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 max-w-md mx-auto">
                <div className="relative mb-5">
                  <div
                    className={`w-16 h-16 rounded-3xl flex items-center justify-center border border-border-warm shadow-sm ${activeDisplay.iconBgClass} ${activeDisplay.iconColorClass}`}
                  >
                    <PersonaIcon personaId={activeDisplay.id} className="w-7 h-7" />
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-espresso text-balance">
                  {activeDisplay.greetingTitle}
                </h1>
                <p className="mt-2.5 text-sm text-taupe leading-relaxed">
                  {activeDisplay.greetingSubtitle}
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-3.5 pb-2">
                {session.branchedFrom && (
                  <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] text-taupe">
                    <GitBranch className="w-3 h-3 text-amber-warm shrink-0" />
                    <span className="truncate max-w-xs">
                      شاخه جدید از «{session.branchedFrom}»
                    </span>
                  </div>
                )}

                {session.messages.map((message, index) => {
                  const isLast = index === session.messages.length - 1;
                  return (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      canInteract={!isStreaming}
                      onRetry={isLast && message.isError ? handleRetryLast : undefined}
                      onEditSubmit={handleEditUserMessage}
                      onBranch={handleBranchAtMessage}
                    />
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </main>

        {/* Modern Floating Composer */}
        <footer className="shrink-0 bg-gradient-to-t from-canvas via-canvas/95 to-transparent pt-1">
          <div className="w-full max-w-2xl mx-auto px-3 sm:px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (canSend) {
                  void sendMessage(inputText);
                }
              }}
              className="flex items-end gap-2 bg-surface border border-border-warm focus-within:border-amber-warm rounded-[22px] ps-4 pe-2 py-2 shadow-[0_6px_26px_rgba(0,0,0,0.08)] focus-within:shadow-[0_8px_28px_rgba(184,80,40,0.16)] transition-all"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="هر چیزی بگو..."
                aria-label="متن پیام"
                className="flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-espresso placeholder:text-taupe focus:outline-none max-h-[120px]"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  className="min-h-[42px] min-w-[42px] w-[42px] h-[42px] rounded-2xl bg-espresso hover:bg-espresso/85 text-canvas flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="توقف پاسخ"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!canSend}
                  className={`min-h-[42px] min-w-[42px] w-[42px] h-[42px] rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                    canSend
                      ? 'bg-gradient-to-br from-[#c35930] to-[#a6421d] hover:from-[#cf6238] hover:to-[#b34921] text-white shadow-sm active:scale-95 cursor-pointer'
                      : 'bg-sand text-taupe cursor-not-allowed'
                  }`}
                  aria-label="ارسال پیام"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>
        </footer>
      </div>

      {branchModal && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xs rounded-2xl bg-surface border border-border-warm shadow-2xl p-5 flex flex-col items-center text-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors duration-200 ${
                branchModal.status === 'done'
                  ? 'bg-amber-warm text-white'
                  : 'bg-amber-tint text-amber-warm'
              }`}
            >
              {branchModal.status === 'done' ? (
                <Check className="w-5 h-5" />
              ) : (
                <GitBranch className="w-5 h-5 animate-pulse" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-bold text-espresso">
                {branchModal.status === 'done' ? 'شاخه شما ایجاد شد ✨' : 'در حال شاخه‌سازی...'}
              </p>
              <p className="text-xs text-taupe">
                {branchModal.status === 'done'
                  ? 'گفتگوی جدید آماده ادامه دادنِ مسیرته 🌿'
                  : 'دارم یه شاخه تازه از این گفتگو می‌سازم'}
              </p>
            </div>

            <div className="w-full h-2 rounded-full bg-sand overflow-hidden border border-border-warm/60">
              <div
                className={`h-full rounded-full bg-amber-warm transition-all duration-300 ease-out ${branchModal.widthClass}`}
              />
            </div>
          </div>
        </div>
      )}

      {isModelMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 backdrop-blur-[2px] pt-[calc(3.9rem+env(safe-area-inset-top))] px-4"
          onClick={() => setIsModelMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="انتخاب مدل"
            onClick={(e) => e.stopPropagation()}
            className="animate-eli-dropdown-down w-full max-w-[300px] max-h-[70dvh] flex flex-col rounded-2xl bg-surface border border-border-warm shadow-[0_18px_48px_rgba(0,0,0,0.24)] overflow-hidden"
          >
            <div className="p-2 overflow-y-auto space-y-1">
              {ELI_PERSONAS.map((persona) => {
                const isSelected = activeDisplay.id === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      handleSelectPersona(persona.id);
                      setIsModelMenuOpen(false);
                    }}
                    className={`w-full min-h-[50px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 text-start transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-tint text-espresso border border-amber-warm/35'
                        : 'text-espresso hover:bg-sand border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${persona.iconBgClass} ${persona.iconColorClass}`}
                      >
                        <PersonaIcon personaId={persona.id} className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-xs truncate ${
                            isSelected ? 'font-bold text-amber-warm' : 'font-semibold'
                          }`}
                        >
                          {persona.label}
                        </span>
                        <span className="block text-[10px] text-taupe truncate mt-0.5">
                          {persona.shortDesc}
                        </span>
                      </span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-amber-warm shrink-0" />}
                  </button>
                );
              })}

              {customPersonas.length > 0 && (
                <>
                  <div className="my-1.5 border-t border-border-warm" />
                  <p className="px-2.5 py-1 text-[10px] font-semibold text-taupe">
                    مدل‌های ساخته‌شده
                  </p>
                  {customPersonas.map((custom) => {
                    const isSelected = activeDisplay.id === custom.id;
                    return (
                      <button
                        key={custom.id}
                        type="button"
                        onClick={() => {
                          handleSelectPersona(custom.id);
                          setIsModelMenuOpen(false);
                        }}
                        className={`w-full min-h-[46px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2.5 text-start transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-amber-tint text-espresso border border-amber-warm/35'
                            : 'text-espresso hover:bg-sand border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-amber-tint text-amber-warm">
                            <WandSparkles className="w-4 h-4" />
                          </span>
                          <span className="text-xs font-semibold truncate">
                            {custom.name}
                          </span>
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-amber-warm shrink-0" />}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
