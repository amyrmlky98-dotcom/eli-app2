import type {EliPersonaId} from '../types/chat';

export interface EliPersonaOption {
  id: EliPersonaId;
  label: string;
  shortDesc: string;
  emoji: string;
  iconBgClass: string;
  iconColorClass: string;
  greetingTitle: string;
  greetingSubtitle: string;
}

export const ELI_PERSONAS: EliPersonaOption[] = [
  {
    id: 'normal',
    label: 'الی عادی',
    shortDesc: 'گپ خودمونی و همه‌کاره',
    emoji: '✨',
    iconBgClass: 'bg-[#fdf1e8] dark:bg-[#3a2319]',
    iconColorClass: 'text-[#b85028] dark:text-[#ee8d64]',
    greetingTitle: 'من الی‌ام ☕✨',
    greetingSubtitle:
      'هر چی تو دلته بگو؛ از گپ‌های روزمره و ایده گرفتن تا نوشتن یه متن قشنگ، کنارت هستم 🌿💬',
  },
  {
    id: 'psychologist',
    label: 'الی روانشناس',
    shortDesc: 'همدل، آرام و راهکارمحور',
    emoji: '🧠',
    iconBgClass: 'bg-[#eef4f8] dark:bg-[#192b38]',
    iconColorClass: 'text-[#2b6287] dark:text-[#6db5e3]',
    greetingTitle: 'من الی‌ام 🌱🧠',
    greetingSubtitle:
      'اینجا یه فضای امن و بدون قضاوته. هر حسی داری یا هر فکری ذهنت رو درگیر کرده، راحت برام تعریف کن 💙',
  },
  {
    id: 'doctor',
    label: 'الی دکتر',
    shortDesc: 'راهنمای سریع و دقیق سلامت',
    emoji: '🩺',
    iconBgClass: 'bg-[#ecf6f1] dark:bg-[#173024]',
    iconColorClass: 'text-[#246e4b] dark:text-[#5cc894]',
    greetingTitle: 'من الی‌ام 🩺✨',
    greetingSubtitle:
      'درباره علائم، سلامتی یا مراقبت‌های روزمره سوالی داری؟ دقیق برام بنویس تا سریع راهنماییت کنم 🌿',
  },
  {
    id: 'affectionate',
    label: 'الی عاطفی',
    shortDesc: 'صمیمی، عاشقانه و حواس‌جمع',
    emoji: '❤️',
    iconBgClass: 'bg-[#fceef0] dark:bg-[#391b23]',
    iconColorClass: 'text-[#b3324c] dark:text-[#ef7b91]',
    greetingTitle: 'من الی‌ام، دلم برات تنگ شده بود ❤️✨',
    greetingSubtitle:
      'بگو ببینم امروزت چطور گذشت جانم؟ هر چی تو دلت هست با من در میون بذار، حواسم بهت هست 🌙💛',
  },
  {
    id: 'comfort',
    label: 'الی دلداری',
    shortDesc: 'سنگ‌صبور و آرامش‌بخش',
    emoji: '🕊️',
    iconBgClass: 'bg-[#f4f1f8] dark:bg-[#292238]',
    iconColorClass: 'text-[#62488a] dark:text-[#b298e3]',
    greetingTitle: 'من الی‌ام، کنارتم 🤍🕊️',
    greetingSubtitle:
      'اگه دلت گرفته یا خسته‌ای، هر چی سنگینی می‌کنه رو بریز بیرون تا با هم آرومش کنیم 🌧️🌤️',
  },
  {
    id: 'teacher',
    label: 'الی معلم',
    shortDesc: 'آموزش منظم و بخش‌بخش',
    emoji: '📚',
    iconBgClass: 'bg-[#fbf4e6] dark:bg-[#352915]',
    iconColorClass: 'text-[#9b6516] dark:text-[#e9b65c]',
    greetingTitle: 'من الی‌ام 📚✨',
    greetingSubtitle:
      'هر درس، مهارت یا موضوع سختی رو بگو تا خیلی خودمونی، مرتب و بخش‌بخش برات جا بندازم 💡✏️',
  },
];

export function getPersonaById(id?: string): EliPersonaOption {
  return ELI_PERSONAS.find((p) => p.id === id) ?? ELI_PERSONAS[0];
}
