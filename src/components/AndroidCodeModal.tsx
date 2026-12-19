import {Check, Code2, Copy, Download, FileCode, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {ANDROID_PROJECT_FILES} from '../data/androidProjectFiles';

interface AndroidCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AndroidCodeModal({isOpen, onClose}: AndroidCodeModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeFile = ANDROID_PROJECT_FILES[selectedIndex] ?? ANDROID_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-code-title"
    >
      <div className="w-full max-w-5xl h-[88dvh] bg-surface rounded-2xl border border-border-warm shadow-xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-border-warm bg-canvas">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-tint text-amber-warm flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="android-code-title" className="text-base font-bold text-espresso truncate">
                سورس‌کد اندروید (Kotlin و Jetpack Compose)
              </h2>
              <p className="text-xs text-taupe truncate">
                پروژه کامل Material 3 با چیدمان راست‌به‌چپ و اتصال Streaming به Gemini API
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-taupe hover:text-espresso hover:bg-sand transition-colors cursor-pointer shrink-0"
            aria-label="بستن پنجره کد"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          <aside className="md:w-72 border-b md:border-b-0 md:border-e border-border-warm bg-canvas/60 overflow-x-auto md:overflow-y-auto shrink-0">
            <div className="flex md:flex-col gap-1 p-2.5">
              {ANDROID_PROJECT_FILES.map((file, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(idx);
                      setCopied(false);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-start transition-colors shrink-0 md:shrink cursor-pointer ${
                      isActive
                        ? 'bg-amber-warm text-white'
                        : 'text-espresso hover:bg-sand'
                    }`}
                  >
                    <FileCode className="w-4 h-4 shrink-0 opacity-85" />
                    <span className="text-xs font-mono truncate" dir="ltr">
                      {file.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#1e1a17]">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#29231f] border-b border-white/10">
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#e8dfd3] truncate" dir="ltr">
                  {activeFile.path}
                </p>
                <p className="text-[11px] text-[#b8aca0] truncate mt-0.5">
                  {activeFile.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-[#f5efe6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>دانلود</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-warm hover:bg-amber-warm-hover text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'کپی شد' : 'کپی کد'}</span>
                </button>
              </div>
            </div>

            <pre
              dir="ltr"
              className="flex-1 overflow-auto p-4 text-[13px] leading-relaxed font-mono text-[#f5efe6]"
            >
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
