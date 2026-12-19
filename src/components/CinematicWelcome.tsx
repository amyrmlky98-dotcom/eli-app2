import {ArrowLeft, Sparkles} from 'lucide-react';
import {useState} from 'react';
import {ELI_PERSONAS} from '../data/personas';
import type {EliPersonaId} from '../types/chat';
import {EliAvatar} from './EliAvatar';
import {PersonaIcon} from './PersonaIcon';

interface CinematicWelcomeProps {
  selectedPersonaId: string;
  isExiting: boolean;
  onSelectPersona: (personaId: EliPersonaId) => void;
  onEnter: () => void;
}

export function CinematicWelcome({
  selectedPersonaId,
  isExiting,
  onSelectPersona,
  onEnter,
}: CinematicWelcomeProps) {
  const [hasHighlightedModel, setHasHighlightedModel] = useState(false);

  const handleCardSelect = (id: EliPersonaId) => {
    onSelectPersona(id);
    setHasHighlightedModel(true);
  };

  return (
    <div
      className={`animate-eli-cinema-in relative h-dvh w-full overflow-hidden select-none bg-[#110e0c] text-[#f6f1ea] flex flex-col justify-between px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(0.85rem,env(safe-area-inset-bottom))] transition-all duration-350 ease-out ${
        isExiting ? 'opacity-0 scale-[1.03] blur-[2px] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Cinematic Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-eli-glow absolute -top-24 start-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(196,86,44,0.34)_0%,rgba(196,86,44,0.08)_48%,transparent_72%)] blur-2xl" />
        <div className="absolute -bottom-32 end-[-12%] w-[340px] h-[340px] rounded-full bg-[radial-gradient(circle,rgba(232,163,92,0.16)_0%,transparent_70%)] blur-2xl" />
      </div>

      {/* Compact App Top Strip */}
      <header className="relative z-10 w-full max-w-md mx-auto flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <EliAvatar size="sm" />
          <span className="text-sm font-bold tracking-tight text-[#f6f1ea]">الی</span>
        </div>
        <span className="text-[11px] text-[#b4a79b]">هم‌صحبت هوشمند فارسی</span>
      </header>

      {/* Single-Viewport Native Stage (Zero Scroll) */}
      <main className="relative z-10 w-full max-w-md mx-auto flex-1 min-h-0 flex flex-col items-center justify-center text-center gap-3.5 sm:gap-5 py-2">
        <div className="flex flex-col items-center gap-2.5 sm:gap-3">
          <div className="animate-eli-fade-up relative">
            <div
              aria-hidden="true"
              className="animate-eli-glow absolute -inset-2 rounded-[22px] bg-amber-warm/30 blur-lg"
            />
            <div className="relative p-1 rounded-[22px] border border-[#f6f1ea]/15 bg-[#221c17]/95 shadow-2xl">
              <EliAvatar size="md" />
            </div>
          </div>

          <h1 className="animate-eli-fade-up-delay text-[24px] sm:text-[30px] font-extrabold tracking-tight text-[#faf6f0] leading-[1.24] text-balance">
            سلام، من الی‌ام؛
            <span className="block text-[#e8936a] mt-0.5">رفیق همیشه آماده‌ی گفتگوت</span>
          </h1>

          <p className="animate-eli-fade-up-delay text-[12px] sm:text-[13px] text-[#b9ada0] max-w-xs leading-relaxed">
            مدل دلخواهت رو انتخاب کن و بعد روی «شروع چت» بزن
          </p>
        </div>

        {/* Compact 2x3 Touch Model Selector */}
        <div className="animate-eli-fade-up-late w-full grid grid-cols-2 gap-2 text-start">
          {ELI_PERSONAS.map((persona) => {
            const isActive = hasHighlightedModel && persona.id === selectedPersonaId;
            const isInitialSelected = !hasHighlightedModel && persona.id === selectedPersonaId;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => handleCardSelect(persona.id)}
                className={`group min-h-[50px] flex items-center gap-2 px-2.5 py-2 rounded-2xl border text-start transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                  isActive
                    ? 'bg-[#31241c] border-[#f09362] ring-1 ring-[#f09362]/60 text-[#faf6f0] shadow-[0_6px_18px_rgba(212,105,63,0.28)]'
                    : isInitialSelected
                      ? 'bg-[#251e19] border-[#f6f1ea]/22 text-[#f3ece3]'
                      : 'bg-[#1c1713]/90 hover:bg-[#241d18] border-[#f6f1ea]/10 text-[#e4dbd0]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${persona.iconBgClass} ${persona.iconColorClass}`}
                >
                  <PersonaIcon personaId={persona.id} className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold truncate leading-tight">
                    {persona.label}
                  </span>
                  <span className="block text-[10px] text-[#9b8f83] truncate mt-0.5 leading-tight">
                    {persona.shortDesc}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Neon-Lit Start Chat CTA */}
        <div className="animate-eli-fade-up-late w-full flex flex-col items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={onEnter}
            className={`group w-full max-w-[260px] min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-br from-[#d3673c] to-[#ab451f] hover:from-[#de7247] hover:to-[#bd4e25] text-white text-sm font-bold active:scale-[0.97] transition-all duration-200 cursor-pointer whitespace-nowrap border ${
              hasHighlightedModel
                ? 'eli-neon-cta border-[#fbbf24]/95 scale-[1.02]'
                : 'border-[#f59e0b]/45 shadow-[0_8px_22px_rgba(184,80,40,0.34)]'
            }`}
          >
            {hasHighlightedModel && (
              <Sparkles className="w-4 h-4 text-[#fde68a] shrink-0" aria-hidden="true" />
            )}
            <span>شروع چت</span>
            <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
          </button>

          <span
            className={`text-[11px] h-4 transition-opacity duration-200 ${
              hasHighlightedModel ? 'text-[#fbbf24] opacity-100' : 'opacity-0'
            }`}
          >
            برای شروع روی «شروع چت» بزن
          </span>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-md mx-auto text-center text-[10px] text-[#7c7166] shrink-0">
        گفتگوها فقط روی دستگاه خودت ذخیره می‌شن
      </footer>
    </div>
  );
}
