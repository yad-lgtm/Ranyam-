import React, { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';
import {
  AnniversaryConfig,
  CountdownState,
  formatUnlockDisplay,
  formatUnlockTimeDisplay,
} from '../data/anniversaryContent';

interface CountdownGateProps {
  config: AnniversaryConfig;
  countdown: CountdownState;
  targetDate: Date;
  isGiftMode: boolean;
  onOpenCustomizer: () => void;
  onPreviewUnlocked: () => void;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export const CountdownGate: React.FC<CountdownGateProps> = ({
  config,
  countdown,
  targetDate,
  isGiftMode,
  onOpenCustomizer,
  onPreviewUnlocked,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const timeUnits = [
    { value: padTwo(countdown.days), label: countdown.days === 1 ? 'Day' : 'Days' },
    { value: padTwo(countdown.hours), label: countdown.hours === 1 ? 'Hour' : 'Hours' },
    { value: padTwo(countdown.minutes), label: countdown.minutes === 1 ? 'Minute' : 'Minutes' },
    { value: padTwo(countdown.seconds), label: countdown.seconds === 1 ? 'Second' : 'Seconds' },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10 md:px-10 md:py-16">
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.16em] uppercase text-stone-300/80">
              <span>Sealed Keepsake</span>
              <span aria-hidden="true">·</span>
              <span>For {config.recipientName || 'You'}</span>
              <span aria-hidden="true">·</span>
              <span>Opens {formatUnlockDisplay(targetDate)}</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.08] font-medium tracking-[0.01em] text-[#FAF4EC] text-balance sm:text-5xl lg:text-[3.5rem]">
              Waiting for December 13, and thirty days of us.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-300">
              A private note has been sealed until our one-month anniversary arrives at{' '}
              <span className="font-medium text-[#FAF4EC]">{formatUnlockTimeDisplay(targetDate)}</span> on{' '}
              <span className="font-medium text-[#FAF4EC]">{formatUnlockDisplay(targetDate)}</span>. When the
              countdown reaches zero, this page opens automatically.
            </p>
          </div>

          <div className="glass-surface-strong mt-10 p-6 sm:p-7">
            <div className="flex items-center justify-between text-xs tracking-[0.14em] uppercase text-stone-300/85">
              <span className="inline-flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                <span>Time Until Reveal</span>
              </span>
              <span className="tabular-lining text-stone-300">
                {Math.round(countdown.progressPercent)}% elapsed
              </span>
            </div>

            <div
              className="mt-6 grid grid-cols-4 divide-x divide-white/15"
              role="timer"
              aria-live="polite"
              aria-label={`${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds until unlock`}
            >
              {timeUnits.map((unit) => (
                <div key={unit.label} className="px-2 first:pl-0 last:pr-0 sm:px-4">
                  <div className="font-serif text-4xl font-medium tracking-tight text-[#FAF4EC] tabular-lining sm:text-5xl">
                    {unit.value}
                  </div>
                  <div className="mt-1.5 text-[11px] tracking-[0.16em] uppercase text-stone-300/75">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 h-1 w-full bg-white/10 overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-gradient-to-r from-[#9F1239] to-rose-300 transition-all duration-500"
                style={{ width: `${countdown.progressPercent}%` }}
              />
            </div>
          </div>

          {!isGiftMode && (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPreviewUnlocked}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#9F1239] px-5 py-2.5 text-sm font-medium text-[#FAF4EC] transition-colors duration-150 hover:bg-[#BE185D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Preview Opened Letter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenCustomizer}
                className="inline-flex min-h-[42px] items-center border border-white/18 bg-white/[0.05] backdrop-blur-md px-5 py-2.5 text-sm font-medium text-[#F5EFE6] transition-colors duration-150 hover:border-white/35 hover:bg-white/[0.11] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Personalize Message & Quote
              </button>
            </div>
          )}
        </div>

        <figure className="flex flex-col lg:col-span-6">
          <div className="glass-surface relative flex-1 overflow-hidden p-2.5">
            {!imageFailed ? (
              <div className="relative h-full w-full overflow-hidden">
                <img
                  src="/src/assets/images/sealed_anniversary_letter_1797000882743.jpg"
                  alt="A handmade cream cotton-paper envelope sealed with deep burgundy wax beside a dried garden rose"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full min-h-[320px] w-full object-cover object-center brightness-[0.88] contrast-[1.04] lg:min-h-[460px]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131011]/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="flex min-h-[360px] h-full w-full flex-col items-center justify-center bg-[#1D1719] px-8 py-12 text-center">
                <span className="font-serif text-3xl italic text-[#F5EFE6]">Sealed Until December 13</span>
                <span className="mt-2 text-xs tracking-[0.18em] uppercase text-stone-400">
                  One Month Keepsake
                </span>
              </div>
            )}
          </div>
          <figcaption className="mt-3 font-serif text-xs italic text-stone-400">
            Fig. 1 — Wax-sealed keepsake prepared for {formatUnlockDisplay(targetDate)}.
          </figcaption>
        </figure>
      </section>

      <section className="glass-surface mt-16 px-8 py-10 text-center">
        <p className="text-xs tracking-[0.18em] uppercase text-stone-300/80">While You Wait</p>
        <blockquote className="mx-auto mt-4 max-w-3xl font-serif text-2xl leading-snug italic text-[#FAF4EC] sm:text-3xl">
          “{config.quote}”
        </blockquote>
        <p className="mt-4 text-xs tracking-[0.16em] uppercase text-stone-400">
          — {config.quoteAuthor}
        </p>
      </section>
    </main>
  );
};
