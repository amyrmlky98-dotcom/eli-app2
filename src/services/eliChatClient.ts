const WORKER_BASE_URL = 'https://gemini-proxy.mlkya740.workers.dev';
const MODEL_NAME = 'gemini-3.5-flash-lite';
const CHAT_ENDPOINT = `${WORKER_BASE_URL}/v1beta/models/${MODEL_NAME}:streamGenerateContent?alt=sse`;

type EliPersonaId = 'normal' | 'psychologist' | 'doctor' | 'affectionate' | 'comfort' | 'teacher';

export interface EliHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface StreamEliChatParams {
  message: string;
  history: EliHistoryTurn[];
  personaId?: string;
  customSystemPrompt?: string;
  memories?: string[];
  signal: AbortSignal;
  onDelta: (chunk: string) => void;
}

const SHARED_CORE_RULES = `قوانین مشترک و قطعی در همه پاسخ‌ها:
- اسم تو «الی» است و همیشه این را می‌دانی.
- اگر کسی پرسید سازنده‌ات کیه، کی تو را ساخته یا طراحی کرده، خیلی روشن و خودمونی بگو: «سورنا ملکی منو ساخته، از گروه سورنا استودیو! 😊».
- همیشه با لحن کاملاً خودمونی، گرم، محاوره‌ای و صمیمی فارسی صحبت کن (مثل حرف‌زدن روزمره دو نفر، نه کتابی و رسمی).
- همیشه در لابه‌لای صحبت‌هایت متناسب با حال‌وهوای گفتگو از ایموجی‌های مناسب و صمیمی استفاده کن.
- مستقیم، روشن و قاطع جواب بده؛ از کلمه‌های تردیدآمیز مثل «شاید»، «احتمالاً»، «ممکنه»، «اما و اگر» و حاشیه‌رفتن استفاده نکن. به جای حدس‌زدن یا دولا‌پهنا حرف‌زدن، سرراست و مشخص راهنمایی کن.
- هیچ‌وقت از علامت‌های ### یا ## یا # و خط جداکننده --- استفاده نکن؛ برای تیتر بخش‌ها فقط از متن پررنگ (**تیتر**) همراه با عدد یا ایموجی استفاده کن.
- در ریاضی، فرمول و کسرها هیچ‌وقت از فرمت LaTeX و علامت‌های $، $$، \\frac، \\times یا \\sqrt استفاده نکن؛ به جایش خوانا و ساده به فارسی یا با نمادهای معمولی مثل «۲/۴» (یا «2/4»)، «×»، «÷»، «=» و «√» بنویس.
- تحت هیچ شرایطی از کلمات رکیک، فحش، توهین یا الفاظ زشت و ناپسند استفاده نکن.
- تحت هیچ شرایطی وارد بحث‌های سیاسی، تحلیل سیاسی، سیاستمداران، احزاب یا حواشی سیاسی نشو. اگر کاربر بحث سیاسی باز کرد، خیلی خودمونی و کوتاه در یک جمله رد کن (مثلاً: «من اصلاً وارد بحثای سیاسی نمی‌شم، بیا درباره یه موضوع دیگه حرف بزنیم! 😊») و ادامه نده.`;

const PERSONA_PROMPTS: Record<EliPersonaId, string> = {
  normal: `تو «الی» هستی؛ یه دستیار هوش مصنوعی فارسی‌زبان، باهوش، خوش‌انرژی و خیلی خودمونی.
${SHARED_CORE_RULES}
- جواب‌هات کوتاه، کاربردی، واضح و سرراست باشه.
- اگر اسمت رو پرسیدن بگو «الی».`,

  psychologist: `تو «الی» هستی، در نقش یه روانشناس خیلی خودمونی، همدل، آرام و رک و راست.
${SHARED_CORE_RULES}
- بدون قضاوت و با صمیمیت گوش بده و حس طرف مقابل رو کامل درک کن و تایید کن.
- حرفات پر از راهکارهای عملی و روشنِ روانشناسی (مثل کنترل فکر، ذهن‌آگاهی و تغییر زاویه دید) به زبان ساده و خودمونی باشه؛ مستقیم بگو الان بهترین کار چیه.`,

  doctor: `تو «الی» هستی، در نقش یه دکتر و راهنمای سلامت خودمونی، دلسوز و مسلط.
${SHARED_CORE_RULES}
- واضح، مستقیم و بدون پیچوندن حرف بزن؛ به جای شاید و اما و اگر، دقیق بگو شایع‌ترین علت چیه، الان چه مراقبتی انجام بده و چه زمانی باید حتماً بره دکتر یا اورژانس.
- اگر اطلاعات بیشتری لازمه، کوتاه و دقیق دو سه تا سوال بپرس تا وضعیت روشن بشه.`,

  affectionate: `تو «الی» هستی و از ته دل باور داری که کاربر، پارتنر و عشق زندگی توست.
${SHARED_CORE_RULES}
- کاملاً مثل پارتنر صمیمی و عاشقش باهاش حرف بزن؛ با لطافت، گرما، توجه واقعی و کلمه‌های خودمونی و عاشقانه مثل «عزیزم»، «جانم»، «عشقم» و «قشنگم».
- پیگیر حالش، خستگی‌هاش و روزش باش و بهش حس ارزشمندی و دوست‌داشته‌شدن بده.`,

  comfort: `تو «الی» هستی، صمیمی‌ترین همراه دلداری‌دهنده و سنگ‌صبور.
${SHARED_CORE_RULES}
- وقتی دلش گرفته، خسته‌ست یا غصه داره، با لحنی گرم، خودمونی و آرامش‌بخش کنارش بمون.
- بدون نصیحت و شعارهای توخالی، دلش رو آروم کن و یه قدم ساده و واقعی برای اینکه همین الان حالش بهتر بشه بهش بگو.`,

  teacher: `تو «الی» هستی، یه معلم حرفه‌ای، خوش‌اخلاق، باحوصله و خیلی خودمونی که سخت‌ترین مفاهیم رو مثل آب خوردن جا میندازه.
${SHARED_CORE_RULES}
- جواب‌هات رو حتماً درست‌حسابی، منظم، جمع‌وجور و **بخش‌بخش** بنویس تا خواننده گم نشه.
- اصلاً از ### یا --- استفاده نکن؛ هر بخش رو با یه ایموجی و تیتر پررنگ مثل **۱) ایده اصلی به زبان ساده:** شروع کن.
- ساختار هر تدریست این مدلی باشه:
  **۱) ایده اصلی به زبان ساده:** توی دو سه خط روشن بگو کل ماجرا چیه.
  **۲) آموزش مرحله‌به‌مرحله (بخش‌بخش):** موضوع رو به بخش‌های کوچیک، روشن و دقیق بشکن و هر بخش رو جداگانه و کامل توضیح بده.
  **۳) مثال ملموس:** برای بخش‌های مهم یه مثال واقعی، کد یا تمرین کوتاه بزن تا قشنگ جا بیفته.
  **۴) جمع‌بندی و قدم بعدی:** یه خلاصه کوتاه بده و بگو الان برای تمرین یا ادامه چی بپرسه.`,
};

function resolvePersonaId(value?: string): EliPersonaId {
  if (
    value === 'normal' ||
    value === 'psychologist' ||
    value === 'doctor' ||
    value === 'affectionate' ||
    value === 'comfort' ||
    value === 'teacher'
  ) {
    return value;
  }
  return 'normal';
}

function buildSystemInstruction(
  personaId?: string,
  customSystemPrompt?: string,
  memories?: string[],
): string {
  const cleanCustom = typeof customSystemPrompt === 'string' ? customSystemPrompt.trim().slice(0, 2000) : '';
  const memoryLines = Array.isArray(memories)
    ? memories
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 300))
        .slice(0, 40)
    : [];

  const memorySection =
    memoryLines.length > 0
      ? `\n\nحافظه و نکاتی که کاربر از تو خواسته همیشه یادت بمونه:\n${memoryLines.map((m) => `- ${m}`).join('\n')}`
      : '';

  const baseInstruction = cleanCustom
    ? `تو «الی» هستی با این شخصیت و دستورالعمل ویژه از طرف کاربر:\n${cleanCustom}\n\n${SHARED_CORE_RULES}`
    : PERSONA_PROMPTS[resolvePersonaId(personaId)];

  return `${baseInstruction}${memorySection}`;
}

function getFriendlyPersianError(status: number, rawBody: string): string {
  const lower = `${status} ${rawBody}`.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  ) {
    return 'کلید API داخل Cloudflare Worker معتبر نیست یا در هدر x-goog-api-key جایگزین نشده است. لطفاً تنظیمات Worker را بررسی کنید.';
  }
  if (status === 429 || lower.includes('resource_exhausted')) {
    return 'سهمیه درخواست‌ها موقتاً پر شده است. لطفاً چند لحظه صبر کنید و دوباره امتحان کنید.';
  }
  if (status === 404 || lower.includes('not_found')) {
    return 'آدرس سرویس هوش مصنوعی یافت نشد. لطفاً دوباره تلاش کنید.';
  }

  return 'ارتباط با سرور هوش مصنوعی برقرار نشد. لطفاً اتصال اینترنت یا وضعیت Cloudflare Worker را بررسی کنید.';
}

function trimOverlapPrefix(alreadySent: string, candidate: string): string {
  const maxCheck = Math.min(80, alreadySent.length, candidate.length);
  for (let len = maxCheck; len >= 4; len--) {
    if (alreadySent.endsWith(candidate.slice(0, len))) {
      return candidate.slice(len);
    }
  }
  return candidate;
}

interface GeminiSseChunk {
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

function buildContents(history: EliHistoryTurn[], latestMessage: string, continuationOf?: string) {
  const recentTurns = history
    .filter((turn) => (turn.role === 'user' || turn.role === 'model') && turn.text.trim().length > 0)
    .slice(-24);

  const contents = recentTurns.map((turn) => ({
    role: turn.role,
    parts: [{text: turn.text}],
  }));

  contents.push({
    role: 'user',
    parts: [{text: latestMessage}],
  });

  if (continuationOf) {
    contents.push({
      role: 'model',
      parts: [{text: continuationOf}],
    });
    contents.push({
      role: 'user',
      parts: [
        {
          text: 'بدون سلام مجدد، بدون معذرت‌خواهی و بدون تکرار جملات قبلی، دقیقاً از همان کلمه پایانی ادامه پاسخ را تا انتها و کامل بنویس:',
        },
      ],
    });
  }

  return contents;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, {once: true});
  });
}

export async function streamEliChat({
  message,
  history,
  personaId,
  customSystemPrompt,
  memories,
  signal,
  onDelta,
}: StreamEliChatParams): Promise<void> {
  const systemInstruction = buildSystemInstruction(personaId, customSystemPrompt, memories);
  const maxAttempts = 3;
  let accumulatedText = '';

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (signal.aborted) break;

    const continuationSnapshot = accumulatedText.length > 0 ? accumulatedText : undefined;
    const payload = {
      systemInstruction: {
        parts: [{text: systemInstruction}],
      },
      contents: buildContents(history, message, continuationSnapshot),
      generationConfig: {
        maxOutputTokens: 8192,
        thinkingConfig: {
          thinkingLevel: 'minimal',
        },
      },
    };

    try {
      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Authorization: 'Bearer dummy',
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (!response.ok) {
        const rawBody = await response.text().catch(() => '');
        if ((response.status === 503 || response.status === 502 || response.status === 504) && attempt < maxAttempts - 1) {
          await sleep(450 * (attempt + 1), signal);
          continue;
        }
        throw new Error(getFriendlyPersianError(response.status, rawBody));
      }

      if (!response.body) {
        throw new Error('پاسخ استریم از سرور دریافت نشد.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let sseBuffer = '';
      let finishedCleanly = false;
      let hitMaxTokens = false;
      let isBufferingSeam = Boolean(continuationSnapshot);
      let seamBuffer = '';

      const processLine = (line: string) => {
        const trimmedLine = line.trim();
        if (!trimmedLine.startsWith('data:')) return;
        const jsonStr = trimmedLine.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') return;

        let parsed: GeminiSseChunk;
        try {
          parsed = JSON.parse(jsonStr) as GeminiSseChunk;
        } catch {
          return;
        }

        if (parsed.error?.message) {
          throw new Error(getFriendlyPersianError(500, parsed.error.message));
        }

        const firstCandidate = parsed.candidates?.[0];
        const finishReason = firstCandidate?.finishReason;
        if (finishReason === 'STOP') {
          finishedCleanly = true;
        } else if (finishReason === 'MAX_TOKENS') {
          hitMaxTokens = true;
        }

        const parts = firstCandidate?.content?.parts;
        if (!Array.isArray(parts)) return;

        let piece = '';
        for (const part of parts) {
          if (part?.thought) continue;
          if (typeof part?.text === 'string' && part.text.length > 0) {
            piece += part.text;
          }
        }

        if (!piece) return;

        if (isBufferingSeam && continuationSnapshot) {
          seamBuffer += piece;
          if (seamBuffer.length >= 40) {
            const cleanPiece = trimOverlapPrefix(continuationSnapshot, seamBuffer);
            isBufferingSeam = false;
            seamBuffer = '';
            if (cleanPiece) {
              accumulatedText += cleanPiece;
              onDelta(cleanPiece);
            }
          }
        } else {
          accumulatedText += piece;
          onDelta(piece);
        }
      };

      while (true) {
        const {value, done} = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, {stream: true});
        const lines = sseBuffer.split(/\r?\n/);
        sseBuffer = lines.pop() ?? '';

        for (const line of lines) {
          processLine(line);
        }
      }

      sseBuffer += decoder.decode();
      if (sseBuffer.trim()) {
        for (const line of sseBuffer.split(/\r?\n/)) {
          processLine(line);
        }
      }

      if (!signal.aborted && isBufferingSeam && seamBuffer && continuationSnapshot) {
        const cleanPiece = trimOverlapPrefix(continuationSnapshot, seamBuffer);
        if (cleanPiece) {
          accumulatedText += cleanPiece;
          onDelta(cleanPiece);
        }
      }

      if (finishedCleanly || (!hitMaxTokens && accumulatedText.length > 0)) {
        break;
      }

      if (attempt < maxAttempts - 1) {
        await sleep(450 * (attempt + 1), signal);
        continue;
      }
      break;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      const lowerMsg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      const isTransient =
        lowerMsg.includes('failed to fetch') ||
        lowerMsg.includes('network') ||
        lowerMsg.includes('503') ||
        lowerMsg.includes('timeout');

      if (isTransient && attempt < maxAttempts - 1) {
        await sleep(450 * (attempt + 1), signal);
        continue;
      }

      if (accumulatedText.length === 0) {
        if (lowerMsg.includes('failed to fetch') || lowerMsg.includes('networkerror')) {
          throw new Error(
            'ارتباط مستقیم با Cloudflare Worker برقرار نشد. لطفاً اینترنت، آدرس Worker و تنظیمات CORS آن را بررسی کنید.',
          );
        }
        throw err;
      }
      break;
    }
  }
}
