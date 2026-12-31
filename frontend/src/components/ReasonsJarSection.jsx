import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { StickerBadge, WashiTape } from './CuteDoodles';

export function ReasonsJarSection({
  reasons = [],
  personName,
  stickerUrl,
  showBearGifs = true,
  animationPreset,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [pulledCount, setPulledCount] = useState(0);
  const resolvedSticker = stickerUrl || '/bears/bear-jar.gif';

  if (!reasons || reasons.length === 0) return null;

  const currentReason = reasons[index % reasons.length];

  const pullNextNote = () => {
    setPulledCount((c) => c + 1);
    setIndex((prev) => (prev + 1) % reasons.length);
  };

  return (
    <section
      aria-labelledby="reasons-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl px-5 py-14 text-center sm:px-8 sm:py-22">
        <StickerBadge icon="heart" className="mb-5">
          06 / Notes On {personName}
        </StickerBadge>
        <h2 id="reasons-heading" className="sr-only">
          Reasons {personName} Is So Special
        </h2>

        <div className="keepsake-card relative mx-auto max-w-2xl rounded-3xl p-2.5">
          <WashiTape
            color="sage"
            rotate={2}
            className="absolute -top-3 left-1/2 z-10 -translate-x-1/2"
          />
          <div
            className="rounded-2xl border border-dashed px-6 py-10 sm:px-10 sm:py-14"
            style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
          >
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={currentReason.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
                transition={{ duration: 0.3 }}
                className="font-display mx-auto max-w-xl text-2xl font-normal italic leading-snug sm:text-4xl"
                style={{ color: 'var(--brand-ink)' }}
              >
                &ldquo;{currentReason.text}&rdquo;
              </motion.blockquote>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {showBearGifs && (
                <motion.img
                  src={resolvedSticker}
                  alt="Cute blushing bear holding a heart"
                  animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                  transition={animationPreset?.stickerTransition}
                  className="h-14 w-14 object-contain"
                  loading="lazy"
                />
              )}

              <button
                type="button"
                onClick={pullNextNote}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 editorial-label text-[10px] shadow-[0_8px_20px_-10px_rgba(178,58,82,0.5)] transition hover:opacity-92"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                }}
              >
                <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{pulledCount === 0 ? 'Pull Sweet Note' : 'Next Note'}</span>
              </button>

              <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                {String((index % reasons.length) + 1).padStart(2, '0')} /{' '}
                {String(reasons.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
