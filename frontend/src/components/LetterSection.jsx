import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { BowDivider, StickerBadge, WashiTape, WaxSeal } from './CuteDoodles';

export function LetterSection({
  letter,
  personName,
  stickerUrl,
  showBearGifs = true,
  animationPreset,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const resolvedSticker = stickerUrl || '/bears/bear-letter.gif';

  return (
    <section
      id="letter"
      aria-labelledby="letter-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-22">
        <div className="mb-10 text-center">
          <StickerBadge icon="heart" className="mb-3">
            04 / Correspondence
          </StickerBadge>
          <h2 id="letter-heading" className="font-display text-4xl font-medium sm:text-6xl">
            A Private <span className="italic font-normal">Letter</span>
          </h2>
          <BowDivider className="mt-4" />
        </div>

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97 }}
              transition={{ duration: 0.35 }}
              className="mx-auto max-w-md"
            >
              <div className="keepsake-card relative rounded-3xl p-2.5">
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  aria-label={`Open personal letter for ${personName}`}
                  className="group relative flex w-full cursor-pointer flex-col items-center overflow-hidden rounded-2xl border border-dashed px-6 py-12 text-center transition-colors hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:px-8 sm:py-14"
                  style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 400 110"
                    className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-35"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0,0 L200,92 L400,0"
                      fill="var(--brand-soft)"
                      stroke="var(--brand-primary)"
                      strokeWidth="1.2"
                    />
                  </svg>

                  {/* Cute Heart Wax Seal on envelope flap */}
                  <div className="relative z-10 mt-6 mb-3 transition-transform duration-300 group-hover:scale-110">
                    <WaxSeal size={54} />
                  </div>

                  {showBearGifs && (
                    <motion.img
                      src={resolvedSticker}
                      alt="Cute bear holding love letter"
                      loading="lazy"
                      animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                      transition={animationPreset?.stickerTransition}
                      className="relative z-10 mb-3 h-20 w-20 object-contain sm:h-24 sm:w-24"
                    />
                  )}

                  <span className="editorial-label mb-1.5 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                    Sealed with love
                  </span>
                  <p className="font-display text-3xl font-medium italic">For {personName}</p>
                  <span
                    className="mt-6 inline-flex min-h-11 items-center rounded-full px-7 py-2.5 editorial-label text-[10px] shadow-[0_8px_20px_-10px_rgba(178,58,82,0.5)] transition group-hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--brand-primary)',
                      color: 'var(--brand-on-primary)',
                    }}
                  >
                    Break Seal &amp; Read ♡
                  </span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.article
              key="open-letter"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="keepsake-card relative rounded-3xl p-2.5"
            >
              <WashiTape
                color="rose"
                rotate={-4}
                className="absolute -top-3 left-8 z-20"
              />
              <div
                className="rounded-2xl border border-dashed px-6 py-9 sm:px-12 sm:py-12"
                style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
              >
                <div
                  className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b pb-5"
                  style={{ borderColor: 'var(--brand-border)' }}
                >
                  <div className="flex items-center gap-3">
                    <MailOpen className="h-5 w-5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                    <h3 className="font-display text-2xl font-medium italic sm:text-3xl">
                      {letter?.heading || 'A Note For You'}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="min-h-9 cursor-pointer rounded-full border px-4 py-1.5 editorial-label text-[10px] opacity-80 transition hover:opacity-100"
                    style={{
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-ink)',
                    }}
                  >
                    Fold Back
                  </button>
                </div>

                <div
                  className="editorial-dropcap whitespace-pre-line font-display text-xl leading-[1.75] sm:text-2xl"
                  style={{ color: 'var(--brand-ink)' }}
                >
                  {letter?.body}
                </div>

                <div
                  className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
                  style={{ borderColor: 'var(--brand-border)' }}
                >
                  <WaxSeal size={36} />
                  <p className="font-display text-2xl italic" style={{ color: 'var(--brand-primary)' }}>
                    From: {letter?.senderName || 'With Love'}
                  </p>
                </div>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
