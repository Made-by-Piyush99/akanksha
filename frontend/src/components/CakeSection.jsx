import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';

const CANDLE_COUNT = 5;

export function CakeSection({
  personName,
  cakeWishMessage,
  stickerUrl,
  showBearGifs = true,
  animationPreset,
  onAllCandlesBlown,
}) {
  const shouldReduceMotion = useReducedMotion();
  const resolvedSticker = stickerUrl || '/bears/bear-cake.gif';
  const [litCandles, setLitCandles] = useState(
    Array.from({ length: CANDLE_COUNT }, () => true)
  );

  const remaining = litCandles.filter(Boolean).length;
  const allBlown = remaining === 0;

  const blowCandle = (index) => {
    if (!litCandles[index]) return;
    const next = [...litCandles];
    next[index] = false;
    setLitCandles(next);

    if (next.every((lit) => !lit) && typeof onAllCandlesBlown === 'function') {
      onAllCandlesBlown();
    }
  };

  const relightAll = () => {
    setLitCandles(Array.from({ length: CANDLE_COUNT }, () => true));
  };

  return (
    <section aria-labelledby="cake-heading" className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
      <div
        className="rounded-3xl border p-8 text-center shadow-sm sm:p-12"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        {showBearGifs && (
          <motion.div
            animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
            transition={animationPreset?.stickerTransition}
            className="mx-auto mb-2 flex justify-center"
          >
            <img
              src={resolvedSticker}
              alt="Cute bears celebrating with cake"
              loading="lazy"
              className="h-28 w-28 object-contain sm:h-32 sm:w-32"
            />
          </motion.div>
        )}
        <p
          className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: 'var(--brand-primary)' }}
        >
          Make A Wish
        </p>
        <h2 id="cake-heading" className="font-display mb-3 text-3xl font-semibold sm:text-4xl">
          Blow Out the Candles
        </h2>
        <p className="mb-8 text-sm sm:text-base" style={{ color: 'var(--brand-muted)' }}>
          {allBlown
            ? 'All candles are blown out!'
            : `Click or tap each glowing candle (${remaining} left) to blow it out — no microphone needed.`}
        </p>

        {/* Interactive Cake */}
        <div className="mx-auto flex max-w-sm flex-col items-center py-4">
          {/* Candles Row */}
          <div className="relative z-10 -mb-2 flex items-end justify-center gap-3.5 sm:gap-7">
            {litCandles.map((isLit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => blowCandle(idx)}
                aria-label={
                  isLit
                    ? `Candle ${idx + 1}, lit. Click to blow out.`
                    : `Candle ${idx + 1}, blown out.`
                }
                aria-pressed={!isLit}
                className="group relative flex cursor-pointer flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
              >
                {/* Flame or Smoke */}
                <div className="relative mb-1 flex h-9 w-6 items-end justify-center">
                  {isLit ? (
                    <motion.div
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : {
                              scale: [1, 1.12, 0.96, 1.08, 1],
                              rotate: [-3, 3, -2, 2, 0],
                            }
                      }
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        delay: idx * 0.15,
                      }}
                      className="flex items-center justify-center"
                    >
                      <span
                        className="absolute h-7 w-7 rounded-full blur-md"
                        style={{ backgroundColor: 'rgba(255, 190, 90, 0.55)' }}
                      />
                      <Flame className="relative h-7 w-7 fill-amber-400 text-orange-500 drop-shadow" />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0.8, y: 0 }}
                      animate={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.9 }}
                      className="h-3 w-3 rounded-full bg-neutral-300/80 blur-[1px]"
                    />
                  )}
                </div>

                {/* Wick */}
                <div className="h-2 w-0.5 bg-neutral-700" />

                {/* Candle Body */}
                <div
                  className="h-14 w-3.5 rounded-t-md border shadow-xs transition-transform group-hover:-translate-y-0.5 sm:w-4"
                  style={{
                    backgroundColor:
                      idx % 2 === 0 ? 'var(--brand-primary)' : '#f4a261',
                    borderColor: 'rgba(0,0,0,0.08)',
                    opacity: isLit ? 1 : 0.72,
                  }}
                />
              </button>
            ))}
          </div>

          {/* Cake Top Frosting & Tiers (SVG) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 340 165"
            className="w-full max-w-[320px] drop-shadow-md"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Top layer */}
            <rect x="60" y="18" width="220" height="52" rx="16" fill="#fde2e4" />
            {/* Frosting drip */}
            <path
              d="M60 30 Q75 48 92 32 Q110 52 128 32 Q148 50 170 32 Q192 52 212 32 Q232 48 250 32 Q266 46 280 30 L280 18 Q280 10 264 10 L76 10 Q60 10 60 18 Z"
              fill="#ffffff"
            />
            {/* Sprinkles */}
            <circle cx="95" cy="22" r="2.8" fill="var(--brand-primary)" />
            <circle cx="135" cy="20" r="2.8" fill="#f4a261" />
            <circle cx="176" cy="23" r="2.8" fill="#84a59d" />
            <circle cx="218" cy="20" r="2.8" fill="#e9c46a" />
            <circle cx="250" cy="23" r="2.8" fill="var(--brand-primary)" />

            {/* Bottom tier */}
            <rect x="30" y="68" width="280" height="68" rx="20" fill="#fad2d8" />
            <path
              d="M30 82 Q55 104 82 82 Q110 106 140 82 Q170 104 200 82 Q230 106 258 82 Q285 104 310 82 L310 68 L30 68 Z"
              fill="#fff7f8"
            />
            {/* Cake Stand */}
            <rect x="14" y="136" width="312" height="12" rx="6" fill="#e5d5d8" />
            <rect x="135" y="148" width="70" height="12" rx="5" fill="#d8c3c7" />
          </svg>
        </div>

        {/* Wish Revealed Banner */}
        {allBlown ? (
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto mt-6 max-w-lg rounded-2xl border p-6"
            style={{
              backgroundColor: 'var(--brand-soft)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <div className="mb-2 flex items-center justify-center gap-2 font-semibold" style={{ color: 'var(--brand-primary)' }}>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>Your Wish Is In Motion!</span>
            </div>
            <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-ink)' }}>
              {cakeWishMessage
                ? cakeWishMessage
                : `May every single dream you whispered come true this year, ${personName}. Here's to love, laughter, and magic ahead!`}
            </p>
            <button
              type="button"
              onClick={relightAll}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-ink)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Relight Candles
            </button>
          </motion.div>
        ) : (
          <p className="mt-2 text-xs font-medium" style={{ color: 'var(--brand-muted)' }}>
            Tip: Tap any candle flame above to blow it out.
          </p>
        )}
      </div>
    </section>
  );
}
