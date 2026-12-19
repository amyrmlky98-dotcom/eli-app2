import {Check, Copy, GitBranch, Pencil, RotateCcw, X} from 'lucide-react';
import {useState, type KeyboardEvent} from 'react';
import type {ChatMessage} from '../types/chat';
import {EliAvatar} from './EliAvatar';
import {FormattedMessage} from './FormattedMessage';

interface MessageBubbleProps {
  message: ChatMessage;
  canInteract: boolean;
  onRetry?: () => void;
  onEditSubmit?: (messageId: string, newText: string) => void;
  onBranch?: (messageId: string) => void;
}

export function MessageBubble({
  message,
  canInteract,
  onRetry,
  onEditSubmit,
  onBranch,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(message.text);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveEdit = () => {
    const trimmed = draftText.trim();
    if (!trimmed || !onEditSubmit) return;
    setIsEditing(false);
    onEditSubmit(message.id, trimmed);
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setDraftText(message.text);
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-start w-full group">
        <div className="max-w-[85%] sm:max-w-[74%] flex flex-col items-start gap-1">
          {isEditing ? (
            <div className="w-full min-w-[240px] sm:min-w-[320px] bg-surface border border-amber-warm rounded-2xl p-2.5 shadow-xs">
              <textarea
                rows={2}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={handleEditKeyDown}
                autoFocus
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-espresso focus:outline-none"
              />
              <div className="flex items-center justify-end gap-1.5 mt-2 pt-2 border-t border-border-warm">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setDraftText(message.text);
                  }}
                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-taupe hover:bg-sand transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>لغو</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={!draftText.trim()}
                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-amber-warm hover:bg-amber-warm-hover disabled:opacity-50 text-white transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>ذخیره و ارسال</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-[#c35930] to-[#a6421d] text-white px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-sm">
              <FormattedMessage text={message.text} isUser />
            </div>
          )}

          {!isEditing && (
            <div className="flex items-center gap-2.5 px-1 text-[11px] text-taupe">
              <span className="tabular-nums">{message.timestamp}</span>

              {canInteract && onEditSubmit && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftText(message.text);
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center gap-1 text-taupe hover:text-espresso transition-colors py-0.5 cursor-pointer opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                  aria-label="ویرایش پیام"
                >
                  <Pencil className="w-3 h-3" />
                  <span>ویرایش</span>
                </button>
              )}

              {canInteract && onBranch && (
                <button
                  type="button"
                  onClick={() => onBranch(message.id)}
                  className="inline-flex items-center gap-1 text-taupe hover:text-amber-warm transition-colors py-0.5 cursor-pointer opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                  aria-label="شاخه‌سازی گفتگو از اینجا"
                >
                  <GitBranch className="w-3 h-3" />
                  <span>شاخه جدید</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end w-full group">
      <div className="max-w-[90%] sm:max-w-[78%] flex items-end gap-2">
        <div className="flex flex-col items-end gap-1 min-w-0">
          <div
            className={`px-4 py-3 rounded-2xl rounded-tl-sm border ${
              message.isError
                ? 'bg-[#fdf1ee] border-[#e7bfb5] text-[#8d2c19] dark:bg-[#3a1f1a] dark:border-[#6e352c] dark:text-[#f7b8ac]'
                : 'bg-surface border-border-warm/90 text-espresso shadow-[0_2px_12px_rgb(35,30,26,0.04)]'
            }`}
          >
            {message.isStreaming && message.text.length === 0 ? (
              <div className="flex items-center gap-2 py-0.5 text-sm text-taupe">
                <span>الی در حال نوشتن</span>
                <span className="streaming-cursor" />
              </div>
            ) : (
              <FormattedMessage text={message.text} isStreaming={message.isStreaming} />
            )}

            {message.personaId === 'doctor' && !message.isStreaming && !message.isError && message.text.length > 0 && (
              <p className="mt-2.5 pt-2 border-t border-border-warm text-[11px] text-taupe leading-relaxed">
                ⚕️ این راهنمایی فقط جنبه اطلاع‌رسانی داره و جایگزین معاینه حضوری پزشک نیست؛ مسئولیت تصمیم‌گیری درمانی با خودتونه.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 px-1 text-[11px] text-taupe">
            <span className="tabular-nums">الی · {message.timestamp}</span>

            {!message.isStreaming && message.text.length > 0 && !message.isError && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-taupe hover:text-espresso transition-colors py-0.5 cursor-pointer"
                aria-label="کپی متن پیام"
              >
                {copied ? <Check className="w-3 h-3 text-amber-warm" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'کپی شد' : 'کپی'}</span>
              </button>
            )}

            {canInteract && !message.isStreaming && !message.isError && onBranch && (
              <button
                type="button"
                onClick={() => onBranch(message.id)}
                className="inline-flex items-center gap-1 text-taupe hover:text-amber-warm transition-colors py-0.5 cursor-pointer opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                aria-label="شاخه‌سازی گفتگو از اینجا"
              >
                <GitBranch className="w-3 h-3" />
                <span>شاخه جدید</span>
              </button>
            )}

            {message.isError && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 text-amber-warm hover:text-amber-warm-hover font-medium transition-colors py-0.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>تلاش مجدد</span>
              </button>
            )}
          </div>
        </div>

        <div className="mb-4 shrink-0">
          <EliAvatar size="sm" />
        </div>
      </div>
    </div>
  );
}
