import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';

export function SurpriseSection({ surprise, stickerUrl, showBearGifs = true, animationPreset, onReveal }) {
  const [revealed, setRevealed] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const photoUrl = resolveMediaUrl(surprise?.photoUrl);
  const resolvedSticker = stickerUrl || '/bears/bear-gift.gif';

  const handleReveal = () => {
    setRevealed(true);
    if (typeof onReveal === 'function') {
      onReveal();
    }
  };

  return (
    <section aria-labelledby="surprise-heading" className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
      <div
        className="overflow-hidden rounded-3xl border p-8 text-center shadow-lg sm:p-14"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <AnimatePresence mode="wait">
          {!revealed ? (
            <motion.div
              key="surprise-locked"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
              className="mx-auto max-w-lg py-4"
            >
              {showBearGifs ? (
                <motion.img
                  src={resolvedSticker}
                  alt="Cute bear holding birthday gift"
                  loading="lazy"
                  animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                  transition={animationPreset?.stickerTransition}
                  className="mx-auto mb-3 h-28 w-28 object-contain sm:h-32 sm:w-32"
                />
              ) : (
                <div
                  className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'var(--brand-soft)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Gift className="h-8 w-8" aria-hidden="true" />
                </div>
              )}
              <p
                className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: 'var(--brand-primary)' }}
              >
                Final Keepsake
              </p>
              <h2 id="surprise-heading" className="font-display mb-4 text-3xl font-semibold sm:text-4xl">
                Ready for One More Surprise?
              </h2>
              <p className="mb-8 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-muted)' }}>
                Tap the button below to reveal a special birthday surprise waiting at the end of
                this celebration.
              </p>
              <motion.button
                type="button"
                onClick={handleReveal}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-base font-semibold shadow-md transition hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: 'var(--brand-on-primary)',
                }}
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                Reveal Surprise
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="surprise-unlocked"
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-2xl"
            >
              <div
                className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-widest"
                style={{
                  backgroundColor: 'var(--brand-soft)',
                  color: 'var(--brand-primary)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Surprise Unlocked</span>
              </div>

              <h2 id="surprise-heading" className="font-display mb-5 text-3xl font-semibold sm:text-5xl">
                {surprise?.heading || 'Your Birthday Surprise'}
              </h2>

              {photoUrl && (
                <div
                  className="mx-auto mb-7 max-w-md overflow-hidden rounded-2xl border shadow-md"
                  style={{ borderColor: 'var(--brand-border)' }}
                >
                  <img
                    src={photoUrl}
                    alt={surprise?.heading || 'Surprise keepsake'}
                    className="max-h-80 w-full object-cover"
                  />
                </div>
              )}

              <p
                className="whitespace-pre-line text-base leading-relaxed sm:text-lg"
                style={{ color: 'var(--brand-ink)' }}
              >
                {surprise?.message}
              </p>

              <button
                type="button"
                onClick={() => onReveal && onReveal()}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
                style={{
                  borderColor: 'var(--brand-border)',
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
