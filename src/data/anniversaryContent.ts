export interface MomentEntry {
  label: string;
  title: string;
  detail: string;
}

export interface MessagePreset {
  id: string;
  label: string;
  tone: string;
  body: string;
}

export interface QuotePreset {
  id: string;
  text: string;
  author: string;
}

export interface AnniversaryConfig {
  recipientName: string;
  senderName: string;
  unlockAt: string;
  message: string;
  quote: string;
  quoteAuthor: string;
  moments: [MomentEntry, MomentEntry, MomentEntry];
}

export const MESSAGE_PRESETS: MessagePreset[] = [
  {
    id: 'sincere',
    label: 'Warm & Sincere',
    tone: 'Heartfelt and grounded',
    body: `One month might look small on a calendar, yet these past thirty days with you have quietly become my favorite chapter.

I didn't expect how quickly being around you would feel like the easiest, most natural thing in the world. It lives in the way you laugh when something catches you off guard, the way a single message from you turns an ordinary afternoon around, and how even quiet moments feel effortless when we are together.

Thank you for thirty days filled with warmth, patience, and memories I keep replaying in my head. Happy one-month anniversary — I cannot wait to see everything the next months bring us.`,
  },
  {
    id: 'playful',
    label: 'Sweet & Playful',
    tone: 'Light, affectionate, upbeat',
    body: `Happy one month to the person who somehow turned thirty days into my favorite streak of good days.

Somewhere between our late-night conversations, inside jokes, and finding any excuse just to stay together a little longer, you became my favorite part of every day. One month in, and my heart still jumps a little every time your name lights up my screen.

Here is to our very first milestone — and to a hundred more ordinary Tuesdays and unforgettable weekends together.`,
  },
  {
    id: 'poetic',
    label: 'Tender & Poetic',
    tone: 'Soft, lyrical, timeless',
    body: `Thirty days ago we began something quiet and new, and somehow it already feels like a place I was always meant to find.

You bring a gentleness into my days that I did not even know I was waiting for. Every walk, every shared glance, and every small kindness you offer without thinking has stayed with me long after the moment passed.

Happy one month, my favorite person. If thirty days with you feels like this, I look forward to every season still ahead of us.`,
  },
];

export const QUOTE_PRESETS: QuotePreset[] = [
  {
    id: 'angelou',
    text: 'In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.',
    author: 'Maya Angelou',
  },
  {
    id: 'neruda',
    text: 'I love you without knowing how, or when, or from where. I love you simply, without problems or pride.',
    author: 'Pablo Neruda',
  },
  {
    id: 'bronte',
    text: 'Whatever our souls are made of, yours and mine are the same.',
    author: 'Emily Brontë',
  },
  {
    id: 'christopher',
    text: 'I swear I couldn’t love you more than I do right now, and yet I know I will tomorrow.',
    author: 'Leo Christopher',
  },
];

export const DEFAULT_CONFIG: AnniversaryConfig = {
  recipientName: 'My Love',
  senderName: 'Yours, always',
  unlockAt: '2026-12-13T00:00',
  message: MESSAGE_PRESETS[0].body,
  quote: QUOTE_PRESETS[0].text,
  quoteAuthor: QUOTE_PRESETS[0].author,
  moments: [
    {
      label: 'Chapter 01 · November 13',
      title: 'Where It Started',
      detail: 'The first day of choosing each other and realizing how effortless it felt from the very beginning.',
    },
    {
      label: 'Chapter 02 · Thirty Days',
      title: 'The Little Things',
      detail: 'Late conversations, shared laughs, and the quiet comfort of having you on my mind all month.',
    },
    {
      label: 'Chapter 03 · December 13 & Beyond',
      title: 'What Comes Next',
      detail: 'Only one month in, with an entire calendar of mornings, trips, and memories still waiting for us.',
    },
  ],
};

export const STORAGE_KEY = 'one_month_anniversary_keepsake_v1';

export function parseLocalDateTime(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value.trim());
  if (!match) {
    return new Date(2026, 11, 13, 0, 0, 0, 0);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  return new Date(year, month, day, hour, minute, 0, 0);
}

export interface CountdownState {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isUnlocked: boolean;
  progressPercent: number;
}

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

export function getCountdownState(targetDate: Date, now: Date): CountdownState {
  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUnlocked: true,
      progressPercent: 100,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const elapsedWithinWindow = Math.max(0, TWO_DAYS_MS - diff);
  const progressPercent = Math.min(100, Math.max(2, (elapsedWithinWindow / TWO_DAYS_MS) * 100));

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isUnlocked: false,
    progressPercent,
  };
}

export function formatUnlockDisplay(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatUnlockTimeDisplay(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function loadInitialConfig(): {
  config: AnniversaryConfig;
  isGiftMode: boolean;
  cloudId: string | null;
} {
  if (typeof window === 'undefined') {
    return { config: DEFAULT_CONFIG, isGiftMode: false, cloudId: null };
  }

  const params = new URLSearchParams(window.location.search);
  const isGiftMode = params.get('gift') === '1';
  const cloudId = params.get('id');

  const to = params.get('to');
  const from = params.get('from');
  const at = params.get('at');
  const msg = params.get('m');
  const quote = params.get('q');
  const quoteAuthor = params.get('qa');

  if (to || from || at || msg || quote || quoteAuthor) {
    return {
      isGiftMode,
      cloudId,
      config: {
        ...DEFAULT_CONFIG,
        recipientName: to ?? DEFAULT_CONFIG.recipientName,
        senderName: from ?? DEFAULT_CONFIG.senderName,
        unlockAt: at ?? DEFAULT_CONFIG.unlockAt,
        message: msg ?? DEFAULT_CONFIG.message,
        quote: quote ?? DEFAULT_CONFIG.quote,
        quoteAuthor: quoteAuthor ?? DEFAULT_CONFIG.quoteAuthor,
      },
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AnniversaryConfig>;
      return {
        isGiftMode,
        cloudId,
        config: {
          ...DEFAULT_CONFIG,
          ...parsed,
          moments: parsed.moments && parsed.moments.length === 3 ? parsed.moments : DEFAULT_CONFIG.moments,
        },
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return { config: DEFAULT_CONFIG, isGiftMode, cloudId };
}

export function buildGiftShareUrl(config: AnniversaryConfig, cloudId?: string | null): string {
  if (typeof window === 'undefined') {
    return '';
  }
  const url = new URL(window.location.href);
  url.search = '';

  if (cloudId) {
    url.searchParams.set('id', cloudId);
    url.searchParams.set('gift', '1');
    return url.toString();
  }

  url.searchParams.set('gift', '1');
  if (config.recipientName !== DEFAULT_CONFIG.recipientName) {
    url.searchParams.set('to', config.recipientName);
  }
  if (config.senderName !== DEFAULT_CONFIG.senderName) {
    url.searchParams.set('from', config.senderName);
  }
  if (config.unlockAt !== DEFAULT_CONFIG.unlockAt) {
    url.searchParams.set('at', config.unlockAt);
  }
  if (config.message !== DEFAULT_CONFIG.message) {
    url.searchParams.set('m', config.message);
  }
  if (config.quote !== DEFAULT_CONFIG.quote) {
    url.searchParams.set('q', config.quote);
  }
  if (config.quoteAuthor !== DEFAULT_CONFIG.quoteAuthor) {
    url.searchParams.set('qa', config.quoteAuthor);
  }
  return url.toString();
}
