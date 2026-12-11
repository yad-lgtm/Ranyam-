import React, { useState } from 'react';
import { Check, Copy, Lock, Printer } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { AnniversaryConfig, formatUnlockDisplay } from '../data/anniversaryContent';

interface UnlockedLetterProps {
  config: AnniversaryConfig;
  targetDate: Date;
  isPreviewMode: boolean;
  isGiftMode: boolean;
  onExitPreview: () => void;
  onOpenCustomizer: () => void;
}

export const UnlockedLetter: React.FC<UnlockedLetterProps> = ({
  config,
  targetDate,
  isPreviewMode,
  isGiftMode,
  onExitPreview,
  onOpenCustomizer,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const paragraphs = config.message
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleCopyMessage = async () => {
    const fullText = `Dear ${config.recipientName},\n\n${config.message}\n\n${config.senderName}\n\n“${config.quote}” — ${config.quoteAuthor}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.main
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-6xl px-6 py-10 md:px-10 md:py-16"
    >
      {isPreviewMode && !isGiftMode && (
        <div className="no-print glass-surface mb-10 flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-xs text-stone-300">
          <div className="flex items-center gap-2">
            <span className="font-medium text-rose-300">Preview Mode</span>
            <span aria-hidden="true">·</span>
            <span>
              Viewing the unlocked keepsake early. Your girlfriend will see the countdown until{' '}
              {formatUnlockDisplay(targetDate)}.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenCustomizer}
              className="font-medium text-[#FAF4EC] underline underline-offset-4 hover:text-rose-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit Message
            </button>
            <button
              type="button"
              onClick={onExitPreview}
              className="inline-flex items-center gap-1.5 font-medium text-[#FAF4EC] underline underline-offset-4 hover:text-rose-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Countdown</span>
            </button>
          </div>
        </div>
      )}

      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.16em] uppercase text-stone-300/80">
              <span>One Month Anniversary</span>
              <span aria-hidden="true">·</span>
              <span>{formatUnlockDisplay(targetDate)}</span>
              <span aria-hidden="true">·</span>
              <span>30 Days Together</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.06] font-medium tracking-[0.01em] text-[#FAF4EC] text-balance sm:text-5xl lg:text-[3.75rem]">
              Happy One Month, {config.recipientName || 'My Love'}.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-300">
              Thirty days since the day we started, and somehow every small moment with you already feels
              like something worth remembering forever.
            </p>
          </div>

          <div className="glass-surface mt-10 px-6 py-5">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="font-serif text-3xl font-medium text-[#FAF4EC] tabular-lining">01</div>
                <div className="mt-1 text-xs tracking-[0.14em] uppercase text-stone-400">Month</div>
              </div>
              <div>
                <div className="font-serif text-3xl font-medium text-[#FAF4EC] tabular-lining">30</div>
                <div className="mt-1 text-xs tracking-[0.14em] uppercase text-stone-400">Days</div>
              </div>
              <div>
                <div className="font-serif text-3xl font-medium text-[#FAF4EC] tabular-lining">Dec 13</div>
                <div className="mt-1 text-xs tracking-[0.14em] uppercase text-stone-400">Milestone</div>
              </div>
            </div>
          </div>
        </div>

        <figure className="flex flex-col lg:col-span-6">
          <div className="glass-surface relative flex-1 overflow-hidden p-2.5">
            {!imageFailed ? (
              <div className="relative h-full w-full overflow-hidden">
                <img
                  src="/src/assets/images/anniversary_morning_roses_1797000883492.jpg"
                  alt="Fresh cream and blush garden roses beside an open handwritten journal in morning light"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full min-h-[320px] w-full object-cover object-center brightness-[0.88] contrast-[1.04] lg:min-h-[440px]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131011]/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="flex min-h-[340px] h-full w-full flex-col items-center justify-center bg-[#1D1719] px-8 py-12 text-center">
                <span className="font-serif text-3xl italic text-[#F5EFE6]">Thirty Days of Us</span>
                <span className="mt-2 text-xs tracking-[0.18em] uppercase text-stone-400">
                  December 13, 2026
                </span>
              </div>
            )}
          </div>
          <figcaption className="mt-3 font-serif text-xs italic text-stone-400">
            Fig. 2 — Morning garden roses & notebook, dedicated on {formatUnlockDisplay(targetDate)}.
          </figcaption>
        </figure>
      </section>

      <article className="glass-surface-strong mx-auto mt-16 max-w-3xl px-7 py-10 sm:px-12 sm:py-14 md:mt-20">
        <div className="text-xs tracking-[0.18em] uppercase text-stone-300/80">
          A Letter For {config.recipientName || 'You'}
        </div>

        <div className="mt-8 space-y-6 font-serif text-xl leading-[1.82] text-[#F2EAE0] sm:text-[1.35rem]">
          {paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:font-serif first-letter:text-5xl first-letter:font-medium first-letter:leading-none first-letter:text-rose-300'
                  : undefined
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10 font-serif text-2xl italic text-[#FAF4EC]">
          {config.senderName || 'Yours, always'}
        </div>
      </article>

      <section className="glass-surface mx-auto mt-14 max-w-3xl px-8 py-10 text-center md:mt-16">
        <p className="text-xs tracking-[0.18em] uppercase text-stone-300/80">Words Worth Keeping</p>
        <blockquote className="mt-4 font-serif text-2xl leading-snug italic text-[#FAF4EC] sm:text-3xl">
          “{config.quote}”
        </blockquote>
        <p className="mt-4 text-xs tracking-[0.16em] uppercase text-stone-400">
          — {config.quoteAuthor}
        </p>
      </section>

      <section className="mt-16 md:mt-20">
        <div className="flex items-baseline justify-between border-b border-white/15 pb-4">
          <h2 className="font-serif text-2xl font-medium text-[#FAF4EC] sm:text-3xl">
            Three Chapters So Far
          </h2>
          <span className="text-xs tracking-[0.14em] uppercase text-stone-400">
            Nov 13 — Dec 13
          </span>
        </div>

        <div className="glass-surface mt-8 grid grid-cols-1 divide-y divide-white/12 md:grid-cols-3 md:divide-x md:divide-y-0">
          {config.moments.map((moment, idx) => (
            <div key={idx} className="p-6 sm:p-8">
              <div className="text-xs tracking-[0.14em] uppercase text-stone-400">
                {moment.label}
              </div>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#FAF4EC]">
                {moment.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">{moment.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="no-print mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-8">
        <p className="text-xs tracking-[0.12em] uppercase text-stone-400">
          Opened on {formatUnlockDisplay(targetDate)}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyMessage}
            className="inline-flex min-h-[40px] items-center gap-2 border border-white/18 bg-white/[0.05] backdrop-blur-md px-4 py-2 text-xs font-medium tracking-wide text-[#F5EFE6] transition-colors duration-150 hover:border-white/35 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                <span>Message Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Sweet Message</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[40px] items-center gap-2 bg-[#9F1239] px-4 py-2 text-xs font-medium tracking-wide text-[#FAF4EC] transition-colors duration-150 hover:bg-[#BE185D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save or Print Letter</span>
          </button>
        </div>
      </section>
    </motion.main>
  );
};
