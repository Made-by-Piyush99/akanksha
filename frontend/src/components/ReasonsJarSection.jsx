import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Heart } from 'lucide-react';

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
    <section aria-labelledby="reasons-heading" className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <div
        className="rounded-3xl border p-6 text-center shadow-sm sm:p-10"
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
              alt="Cute blushing bear holding a heart"
              className="h-28 w-28 object-contain sm:h-32 sm:w-32"
              loading="lazy"
            />
          </motion.div>
        )}

        <div
          className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
        >
          <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Sweet Notes Jar</span>
        </div>

        <h2 id="reasons-heading" className="font-display mb-2 text-3xl font-semibold sm:text-4xl">
          Reasons {personName} Is So Special
        </h2>
        <p className="mb-6 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
          Tap the button to pull a sweet reminder note from the bear jar!
        </p>

        <div
          className="mx-auto mb-6 flex min-h-[120px] max-w-lg items-center justify-center rounded-2xl border p-6"
          style={{
            backgroundColor: 'var(--brand-bg)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={currentReason.id}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10, scale: shouldReduceMotion ? 1 : 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
              transition={{ duration: 0.25 }}
              className="font-display text-lg font-medium leading-relaxed sm:text-2xl"
              style={{ color: 'var(--brand-ink)' }}
            >
              &ldquo;{currentReason.text}&rdquo;
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-col items-center gap-2">
          <motion.button
            type="button"
            onClick={pullNextNote}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-sm transition"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {pulledCount === 0 ? 'Pull a Sweet Note' : 'Pull Another Note'}
          </motion.button>
          <span className="font-mono-num text-xs" style={{ color: 'var(--brand-muted)' }}>
            Note {(index % reasons.length) + 1} of {reasons.length}
          </span>
        </div>
      </div>
    </section>
  );
}
