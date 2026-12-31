import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, RotateCcw } from 'lucide-react';
import { BowDivider, StickerBadge } from './CuteDoodles';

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
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(14);
    }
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
    <section
      id="cake"
      aria-labelledby="cake-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 sm:py-22 lg:grid-cols-12">
        {/* Left Narrative */}
        <div className="text-center lg:col-span-5 lg:text-left">
          <StickerBadge icon="sparkle" className="mb-3">
            05 / Make A Wish
          </StickerBadge>
          <h2 id="cake-heading" className="font-display mb-3 text-4xl font-medium sm:text-5xl">
            Blow out the <span className="italic font-normal">candles.</span>
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed sm:text-base lg:mx-0" style={{ color: 'var(--brand-muted)' }}>
            {allBlown
              ? 'Every flame has been wished away — may the year ahead be as sweet as this cake ♡'
              : `Tap each lit candle (${remaining} left) to make your birthday wish.`}
          </p>

          {allBlown ? (
            <div
              className="keepsake-card rounded-2xl border border-dashed p-5 text-left"
              style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
            >
              <span className="editorial-label mb-1.5 block text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                Wish Sealed ♡
              </span>
              <p className="font-display text-xl italic leading-relaxed" style={{ color: 'var(--brand-ink)' }}>
                {cakeWishMessage
                  ? cakeWishMessage
                  : `May every dream you whispered come true this year, ${personName}.`}
              </p>
              <button
                type="button"
                onClick={relightAll}
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-5 py-2 editorial-label text-[10px] transition hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)]"
                style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Relight Candles
              </button>
            </div>
          ) : (
            showBearGifs && (
              <div
                className="keepsake-card mx-auto inline-flex items-center gap-3 rounded-2xl border border-dashed px-4 py-2.5 lg:mx-0"
                style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
              >
                <motion.img
                  src={resolvedSticker}
                  alt="Cute bears celebrating with cake"
                  loading="lazy"
                  animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                  transition={animationPreset?.stickerTransition}
                  className="h-14 w-14 object-contain"
                />
                <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                  Tap flames to blow ♡
                </span>
              </div>
            )
          )}
        </div>

        {/* Right Cute Rounded Cake Stage */}
        <div className="lg:col-span-7">
          <div className="keepsake-card rounded-3xl p-2.5">
            <div
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-10 sm:py-14"
              style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
            >
              <BowDivider className="mb-6" />

              {/* Candles Row */}
              <div className="relative z-10 -mb-2 flex items-end justify-center gap-3 sm:gap-8">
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
                    className="group relative flex min-w-[44px] cursor-pointer flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                  >
                    <div className="relative mb-1 flex h-9 w-6 items-end justify-center">
                      {isLit ? (
                        <motion.div
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : {
                                  scale: [1, 1.1, 0.96, 1.08, 1],
                                  rotate: [-2.5, 2.5, -1.5, 2, 0],
                                }
                          }
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            delay: idx * 0.14,
                          }}
                          className="flex items-center justify-center"
                        >
                          <span
                            className="absolute h-7 w-7 rounded-full blur-md"
                            style={{ backgroundColor: 'rgba(229, 152, 74, 0.45)' }}
                          />
                          <Flame className="relative h-7 w-7 fill-amber-400 text-orange-600" />
                        </motion.div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0.7, y: 0 }}
                          animate={{ opacity: 0, y: -14 }}
                          transition={{ duration: 0.9 }}
                          className="h-2.5 w-2.5 rounded-full bg-stone-400/70 blur-[1px]"
                        />
                      )}
                    </div>

                    <div className="h-2 w-0.5 bg-stone-800" />

                    <div
                      className="h-16 w-3 rounded-t-sm border transition-transform group-hover:-translate-y-0.5 sm:w-3.5"
                      style={{
                        backgroundColor: idx % 2 === 0 ? 'var(--brand-primary)' : '#e6b868',
                        borderColor: 'rgba(43, 31, 28, 0.12)',
                        opacity: isLit ? 1 : 0.65,
                      }}
                    />
                  </button>
                ))}
              </div>

              {/* Cute Pastel Tiered Cake SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 340 160"
                className="w-full max-w-[320px]"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="64" y="18" width="212" height="50" rx="8" fill="#f9dbe2" stroke="#2b1f1c" strokeOpacity="0.14" />
                <path
                  d="M64 30 Q84 44 104 30 Q124 44 144 30 Q164 44 184 30 Q204 44 224 30 Q244 44 276 30 L276 18 L64 18 Z"
                  fill="#ffffff"
                />
                <circle cx="104" cy="24" r="3" fill="var(--brand-primary)" />
                <circle cx="144" cy="22" r="2.6" fill="#d6a456" />
                <circle cx="184" cy="24" r="3" fill="var(--brand-primary)" />
                <circle cx="224" cy="22" r="2.6" fill="#d6a456" />

                <rect x="34" y="68" width="272" height="66" rx="10" fill="#f2e4dc" stroke="#2b1f1c" strokeOpacity="0.14" />
                <path
                  d="M34 80 Q64 98 94 80 Q124 98 154 80 Q184 98 214 80 Q244 98 274 80 Q290 92 306 80 L306 68 L34 68 Z"
                  fill="#fffaf6"
                />
                {/* Cute hearts along middle tier */}
                <text x="115" y="114" textAnchor="middle" fill="#b23a52" fontSize="13" opacity="0.7">♥</text>
                <text x="170" y="114" textAnchor="middle" fill="#d6a456" fontSize="12" opacity="0.8">✦</text>
                <text x="225" y="114" textAnchor="middle" fill="#b23a52" fontSize="13" opacity="0.7">♥</text>

                {/* Pedestal Stand */}
                <rect x="14" y="134" width="312" height="8" rx="4" fill="#2b1f1c" fillOpacity="0.12" />
                <rect x="140" y="142" width="60" height="10" rx="4" fill="#2b1f1c" fillOpacity="0.16" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
