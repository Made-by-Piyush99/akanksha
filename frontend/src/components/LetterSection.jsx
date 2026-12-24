import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Mail, MailOpen, Heart } from 'lucide-react';

export function LetterSection({ letter, personName, stickerUrl, showBearGifs = true, animationPreset }) {
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const resolvedSticker = stickerUrl || '/bears/bear-letter.gif';

  return (
    <section aria-labelledby="letter-heading" className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
      <div className="mb-10 text-center">
        <p
          className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: 'var(--brand-primary)' }}
        >
          Heartfelt Words
        </p>
        <h2 id="letter-heading" className="font-display text-3xl font-semibold sm:text-5xl">
          A Personal Letter
        </h2>
      </div>

      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="closed-envelope"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-lg"
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={`Open personal letter for ${personName}`}
              className="group relative flex w-full cursor-pointer flex-col items-center overflow-hidden rounded-3xl border px-8 py-14 text-center shadow-lg transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              {/* Decorative envelope flap lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 120"
                className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-35"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,0 L200,98 L400,0"
                  fill="none"
                  stroke="var(--brand-primary)"
                  strokeWidth="2"
                />
              </svg>

              {/* Cute Bear Hugging Envelope or Wax Seal */}
              {showBearGifs ? (
                <motion.img
                  src={resolvedSticker}
                  alt="Cute bear holding love letter"
                  loading="lazy"
                  animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                  transition={animationPreset?.stickerTransition}
                  className="relative z-10 mb-3 h-28 w-28 object-contain transition-transform group-hover:scale-105 sm:h-32 sm:w-32"
                />
              ) : (
                <div
                  className="relative z-10 mb-5 flex h-16 w-16 items-center justify-center rounded-full shadow-md transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: 'var(--brand-on-primary)',
                  }}
                >
                  <Mail className="h-7 w-7" aria-hidden="true" />
                </div>
              )}

              <p className="font-display text-2xl font-semibold">For {personName}</p>
              <p className="mt-2 text-sm" style={{ color: 'var(--brand-muted)' }}>
                Click or tap to break the seal and read your letter
              </p>

              <span
                className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--brand-soft)',
                  color: 'var(--brand-primary)',
                }}
              >
                Open Letter
              </span>
            </button>
          </motion.div>
        ) : (
          <motion.article
            key="open-letter"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl border p-8 shadow-xl sm:p-12"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
          >
            <div className="mb-6 flex items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--brand-border)' }}>
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
                >
                  <MailOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl font-semibold sm:text-3xl">
                  {letter?.heading || 'A Note For You'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
                style={{
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-muted)',
                }}
              >
                Fold Envelope
              </button>
            </div>

            <div
              className="whitespace-pre-line text-base leading-8 sm:text-lg"
              style={{ color: 'var(--brand-ink)' }}
            >
              {letter?.body}
            </div>

            <div className="mt-8 flex items-center justify-end gap-2 border-t pt-6" style={{ borderColor: 'var(--brand-border)' }}>
              <Heart className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <p className="font-display text-lg font-medium italic">
                From: {letter?.senderName || 'With Love'}
              </p>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  );
}
