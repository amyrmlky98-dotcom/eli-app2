import {
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronDown,
  GitBranch,
  MessageSquare,
  MessageSquarePlus,
  Moon,
  Plus,
  Settings,
  Sun,
  Trash2,
  WandSparkles,
  X,
} from 'lucide-react';
import {useState} from 'react';
import type {ChatSession, CustomPersona, MemoryItem, ThemeMode} from '../types/chat';

interface SavedChatsPanelProps {
  sessions: ChatSession[];
  activeSessionId: string;
  activePersonaId: string;
  customPersonas: CustomPersona[];
  memories: MemoryItem[];
  themeMode: ThemeMode;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
  onCreateCustomPersona: (name: string, systemPrompt: string) => void;
  onSelectCustomPersona: (id: string) => void;
  onDeleteCustomPersona: (id: string) => void;
  onAddMemory: (text: string) => void;
  onDeleteMemory: (id: string) => void;
  onChangeTheme: (mode: ThemeMode) => void;
  onCloseDrawer: () => void;
}

function formatPersianTimeShort(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export function SavedChatsPanel({
  sessions,
  activeSessionId,
  activePersonaId,
  customPersonas,
  memories,
  themeMode,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAll,
  onCreateCustomPersona,
  onSelectCustomPersona,
  onDeleteCustomPersona,
  onAddMemory,
  onDeleteMemory,
  onChangeTheme,
  onCloseDrawer,
}: SavedChatsPanelProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [pendingDeleteSession, setPendingDeleteSession] = useState<ChatSession | null>(null);
  const [pendingDeleteCustom, setPendingDeleteCustom] = useState<CustomPersona | null>(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');

  const handleSaveCustom = () => {
    const trimmedName = customName.trim();
    const trimmedPrompt = customPrompt.trim();
    if (!trimmedName || !trimmedPrompt) return;
    onCreateCustomPersona(trimmedName, trimmedPrompt);
    setCustomName('');
    setCustomPrompt('');
    setIsBuilderOpen(false);
    onCloseDrawer();
  };

  const handleSaveMemory = () => {
    const trimmed = memoryDraft.trim();
    if (!trimmed) return;
    onAddMemory(trimmed);
    setMemoryDraft('');
  };

  return (
    <div className="h-full flex flex-col bg-sidebar text-espresso pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Drawer Top Header — Settings sits right at the top corner inside the 3-line menu */}
      <div className="h-14 px-3.5 border-b border-border-warm flex items-center justify-between gap-2 shrink-0">
        {isSettingsOpen ? (
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 rounded-xl text-sm font-bold text-espresso hover:bg-sand transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-amber-warm" />
            <span>تنظیمات</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-2 px-3 rounded-xl bg-surface border border-border-warm hover:border-amber-warm/60 text-xs font-semibold text-espresso shadow-2xs transition-all active:scale-[0.97] cursor-pointer"
            aria-label="باز کردن تنظیمات"
          >
            <Settings className="w-4 h-4 text-amber-warm" />
            <span>تنظیمات</span>
          </button>
        )}

        <button
          type="button"
          onClick={onCloseDrawer}
          className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-taupe hover:text-espresso hover:bg-sand transition-colors cursor-pointer"
          aria-label="بستن منو"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nested Settings View */}
      {isSettingsOpen ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
          <div className="p-3.5 rounded-2xl bg-surface border border-border-warm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-espresso">تم نمایش</span>
              <span className="text-[11px] text-taupe">
                {themeMode === 'dark' ? 'حالت شب فعال' : 'حالت روز فعال'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-sand border border-border-warm">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`min-h-[40px] rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  themeMode === 'light'
                    ? 'bg-surface text-espresso shadow-2xs'
                    : 'text-taupe hover:text-espresso'
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-amber-warm" />
                <span>روز</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`min-h-[40px] rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  themeMode === 'dark'
                    ? 'bg-surface text-espresso shadow-2xs'
                    : 'text-taupe hover:text-espresso'
                }`}
              >
                <Moon className="w-3.5 h-3.5 text-amber-warm" />
                <span>شب</span>
              </button>
            </div>
          </div>

          <div className="pt-4 text-center">
            <p className="text-[11px] text-taupe/70 select-none px-3 py-1.5">
              الی · نسخه ۱.۰ · سورنا استودیو
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Primary Action: New Chat */}
          <div className="p-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                onNewChat();
                onCloseDrawer();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-gradient-to-br from-[#c35930] to-[#a6421d] hover:from-[#cf6238] hover:to-[#b34921] text-white text-xs font-semibold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>گفتگوی جدید</span>
            </button>
          </div>

          {/* Scrollable Main Drawer Sections */}
          <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4 space-y-4">
            {/* Memory Section (افزودن حافظه) */}
            <section className="space-y-1.5">
              <button
                type="button"
                onClick={() => setIsMemoryOpen((prev) => !prev)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-2xl bg-surface border border-border-warm hover:border-amber-warm/60 flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-xl bg-amber-tint text-amber-warm flex items-center justify-center shrink-0">
                    <BrainCircuit className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-espresso truncate">
                    افزودن حافظه
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {memories.length > 0 && (
                    <span className="text-[11px] font-medium text-amber-warm tabular-nums">
                      {memories.length.toLocaleString('fa-IR')}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-taupe transition-transform duration-150 ${
                      isMemoryOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              <p className="px-1.5 text-[10px] leading-relaxed text-taupe">
                زیاد کردن خاطره ممکنه سرعت مدل رو بیاره پایین
              </p>

              {isMemoryOpen && (
                <div className="p-3 rounded-2xl bg-surface border border-border-warm space-y-2.5">
                  <div className="flex flex-col gap-2">
                    <textarea
                      rows={2}
                      value={memoryDraft}
                      onChange={(e) => setMemoryDraft(e.target.value)}
                      placeholder="مثلاً: اسمم رضاست و برنامه‌نویس اندرویدم..."
                      className="w-full resize-none px-3 py-2 rounded-xl bg-canvas border border-border-warm focus:border-amber-warm focus:outline-none text-xs leading-relaxed text-espresso placeholder:text-taupe/70"
                    />
                    <button
                      type="button"
                      onClick={handleSaveMemory}
                      disabled={!memoryDraft.trim()}
                      className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-warm hover:bg-amber-warm-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ذخیره در حافظه</span>
                    </button>
                  </div>

                  {memories.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-border-warm">
                      {memories.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-2 px-2.5 py-2 rounded-xl bg-canvas border border-border-warm/80"
                        >
                          <p className="flex-1 min-w-0 text-[11px] leading-relaxed text-espresso break-words">
                            {item.text}
                          </p>
                          <button
                            type="button"
                            onClick={() => onDeleteMemory(item.id)}
                            className="min-h-[28px] min-w-[28px] rounded-lg flex items-center justify-center text-taupe hover:text-[#c94127] transition-colors cursor-pointer shrink-0"
                            aria-label="حذف حافظه"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Custom System Prompt Builder */}
            <section className="pt-3 border-t border-border-warm space-y-2">
              <button
                type="button"
                onClick={() => setIsBuilderOpen((prev) => !prev)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-2xl bg-surface border border-border-warm hover:border-amber-warm/60 flex items-center justify-between gap-2 text-start transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-xl bg-amber-tint text-amber-warm flex items-center justify-center shrink-0">
                    <WandSparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-espresso truncate">
                    هوش مصنوعی دلخواهت رو بساز
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {customPersonas.length > 0 && (
                    <span className="text-[11px] font-medium text-amber-warm tabular-nums">
                      {customPersonas.length.toLocaleString('fa-IR')}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-taupe transition-transform duration-150 ${
                      isBuilderOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {isBuilderOpen && (
                <div className="p-3 rounded-2xl bg-surface border border-border-warm space-y-2.5">
                  {customPersonas.length > 0 && (
                    <div className="space-y-1.5 pb-2 border-b border-border-warm">
                      {customPersonas.map((custom) => {
                        const isSelected = activePersonaId === custom.id;
                        return (
                          <div
                            key={custom.id}
                            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 transition-colors ${
                              isSelected
                                ? 'bg-amber-tint/70 border-amber-warm/50 text-espresso'
                                : 'bg-canvas border-border-warm/80 text-espresso hover:bg-sand/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectCustomPersona(custom.id);
                                onCloseDrawer();
                              }}
                              className="flex-1 min-w-0 text-start py-1 cursor-pointer flex items-center gap-2"
                            >
                              <WandSparkles className="w-3.5 h-3.5 text-amber-warm shrink-0" />
                              <span className="text-xs font-medium truncate">{custom.name}</span>
                            </button>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-warm shrink-0" />}
                            <button
                              type="button"
                              onClick={() => setPendingDeleteCustom(custom)}
                              className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center text-taupe hover:text-[#c94127] transition-colors cursor-pointer"
                              aria-label={`حذف ${custom.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div>
                    <label className="block text-[11px] font-medium text-taupe mb-1">
                      اسم هوش مصنوعی
                    </label>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="مثلاً: مربی زبان انگلیسی"
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-canvas border border-border-warm focus:border-amber-warm focus:outline-none text-xs text-espresso placeholder:text-taupe/70"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-taupe mb-1">
                      شخصیت و دستورالعمل
                    </label>
                    <textarea
                      rows={3}
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="توضیح بده چطور صحبت کنه، چه نقشی داشته باشه و چطوری کمکت کنه..."
                      className="w-full resize-none px-3 py-2 rounded-xl bg-canvas border border-border-warm focus:border-amber-warm focus:outline-none text-xs leading-relaxed text-espresso placeholder:text-taupe/70"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveCustom}
                    disabled={!customName.trim() || !customPrompt.trim()}
                    className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-warm hover:bg-amber-warm-hover disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ذخیره و شروع گفتگو</span>
                  </button>
                </div>
              )}
            </section>

            {/* Recent Chats */}
            <section className="pt-3 border-t border-border-warm">
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-[11px] font-semibold text-taupe">چت‌های اخیر</span>
                {sessions.length > 0 && (
                  <span className="text-[11px] text-taupe tabular-nums">
                    {sessions.length.toLocaleString('fa-IR')}
                  </span>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="py-5 px-3 text-center rounded-2xl border border-dashed border-border-warm bg-surface/40">
                  <MessageSquare className="w-5 h-5 text-taupe/55 mx-auto mb-1.5" />
                  <p className="text-[11px] text-taupe leading-relaxed">
                    هنوز چتی اینجا نیست. اولین پیامت رو بفرست تا خودکار ذخیره بشه.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {sessions.map((item) => {
                    const isActive = item.id === activeSessionId;
                    return (
                      <div
                        key={item.id}
                        className={`group flex items-center gap-1 rounded-2xl border transition-all ${
                          isActive
                            ? 'bg-surface border-border-warm shadow-2xs text-espresso'
                            : 'bg-transparent hover:bg-surface/60 border-transparent text-espresso'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSession(item.id);
                            onCloseDrawer();
                          }}
                          className="flex-1 min-w-0 text-start px-3 py-2.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            {item.branchedFrom && (
                              <GitBranch className="w-3 h-3 text-amber-warm shrink-0" aria-hidden="true" />
                            )}
                            <p className="text-xs font-medium truncate">{item.title}</p>
                          </div>
                          <p className="text-[10px] text-taupe mt-0.5 tabular-nums truncate">
                            {item.messages.length.toLocaleString('fa-IR')} پیام · {formatPersianTimeShort(item.updatedAt)}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDeleteSession(item);
                          }}
                          className="min-h-[38px] min-w-[38px] me-1 rounded-xl flex items-center justify-center text-taupe/80 hover:text-[#c94127] hover:bg-amber-tint transition-colors cursor-pointer shrink-0 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                          aria-label={`حذف ${item.title}`}
                          title="حذف گفتگو"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {sessions.length > 1 && (
                <div className="mt-2">
                  {confirmClearAll ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClearAll();
                          setConfirmClearAll(false);
                        }}
                        className="flex-1 min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[#b4361d] text-white text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        حذف همه
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sand text-espresso text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        لغو
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="w-full min-h-[36px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium text-taupe hover:text-[#c94127] hover:bg-surface/70 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>پاک کردن همه چت‌ها</span>
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {/* Confirmation Modal for Deleting a Single Chat */}
      {pendingDeleteSession && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPendingDeleteSession(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تایید حذف گفتگو"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-surface border border-border-warm shadow-2xl p-5 space-y-4 text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-tint text-[#c94127] flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-bold text-espresso">
                مطمئنی می‌خوای این چت رو حذف کنی؟
              </p>
              <p className="text-xs text-taupe truncate">
                «{pendingDeleteSession.title}»
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteSession(null)}
                className="min-h-[42px] rounded-xl bg-sand hover:bg-sand-hover text-espresso text-xs font-semibold transition-colors cursor-pointer"
              >
                لغو
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSession(pendingDeleteSession.id);
                  setPendingDeleteSession(null);
                }}
                className="min-h-[42px] rounded-xl bg-[#b4361d] hover:bg-[#9c2c16] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Confirmation Modal for Deleting a Custom AI Persona */}
      {pendingDeleteCustom && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPendingDeleteCustom(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تایید حذف هوش مصنوعی"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-surface border border-border-warm shadow-2xl p-5 space-y-4 text-center"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-tint text-[#c94127] flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-bold text-espresso">
                مطمئنی می‌خوای این هوش مصنوعی رو حذف کنی؟
              </p>
              <p className="text-xs text-taupe truncate">
                «{pendingDeleteCustom.name}»
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPendingDeleteCustom(null)}
                className="min-h-[42px] rounded-xl bg-sand hover:bg-sand-hover text-espresso text-xs font-semibold transition-colors cursor-pointer"
              >
                لغو
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCustomPersona(pendingDeleteCustom.id);
                  setPendingDeleteCustom(null);
                }}
                className="min-h-[42px] rounded-xl bg-[#b4361d] hover:bg-[#9c2c16] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
