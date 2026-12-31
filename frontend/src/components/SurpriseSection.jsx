import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { BowDivider, StickerBadge, WashiTape, WaxSeal } from './CuteDoodles';

export function SurpriseSection({
  surprise,
  stickerUrl,
  showBearGifs = true,
  animationPreset,
  onReveal,
}) {
  const [revealed, setRevealed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const photoUrl = resolveMediaUrl(surprise?.photoUrl);
  const resolvedSticker = stickerUrl || '/bears/bear-gift.gif';

  const handleReveal = () => {
    setRevealed(true);
    onReveal?.();
  };

  return (
    <section aria-labelledby="surprise-heading">
      <div className="mx-auto max-w-5xl px-5 py-16 text-center sm:px-8 sm:py-24">
        <StickerBadge icon="sparkle" className="mb-4">
          10 / Closing Surprise
        </StickerBadge>

        <AnimatePresence mode="wait">
          {!revealed ? (
            <motion.div
              key="surprise-locked"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="keepsake-card mx-auto max-w-md rounded-3xl p-2.5"
            >
              <div
                className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-12 sm:px-10"
                style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
              >
                <WaxSeal size={50} className="mb-4" />

                {showBearGifs && (
                  <motion.img
                    src={resolvedSticker}
                    alt="Cute bear holding birthday gift"
                    loading="lazy"
                    animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                    transition={animationPreset?.stickerTransition}
                    className="mx-auto mb-4 h-24 w-24 object-contain sm:h-28 sm:w-28"
                  />
                )}

                <h2 id="surprise-heading" className="font-display mb-3 text-4xl font-medium sm:text-5xl">
                  One last <span className="italic font-normal">surprise.</span>
                </h2>
                <p className="mb-7 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-muted)' }}>
                  The cutest page of this scrapbook is sealed right here — tap to open!
                </p>

                <button
                  type="button"
                  onClick={handleReveal}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] shadow-[0_12px_26px_-10px_rgba(178,58,82,0.52)] transition hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Reveal Surprise ♡
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="surprise-unlocked"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-3xl"
            >
              <h2 id="surprise-heading" className="font-display mb-4 text-4xl font-medium italic sm:text-6xl">
                {surprise?.heading || 'Your Birthday Surprise'}
              </h2>
              <BowDivider className="mb-8" />

              {photoUrl && (
                <figure className="polaroid-card relative mx-auto mb-8 max-w-[300px] rounded-2xl p-2.5 pb-6 sm:max-w-[340px]">
                  <WashiTape
                    color="rose"
                    rotate={-3}
                    className="absolute -top-3 left-1/2 z-10 -translate-x-1/2"
                  />
                  <div className="overflow-hidden rounded-xl">
                    <img
                      src={photoUrl}
                      alt={surprise?.heading || 'Surprise keepsake'}
                      className="aspect-[9/16] max-h-[460px] w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-2.5 editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                    Closing Keepsake ♡
                  </figcaption>
                </figure>
              )}

              <p
                className="font-display mx-auto max-w-2xl whitespace-pre-line text-xl leading-relaxed sm:text-2xl"
                style={{ color: 'var(--brand-ink)' }}
              >
                {surprise?.message}
              </p>

              <button
                type="button"
                onClick={() => onReveal?.()}
                className="mt-8 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 editorial-label text-[10px] transition hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)]"
                style={{
                  borderColor: 'var(--brand-primary)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Replay Confetti
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
