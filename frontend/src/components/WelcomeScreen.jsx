import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { formatBirthdayDateDisplay } from '../lib/timezoneCountdown';
import { StickerBadge, WashiTape } from './CuteDoodles';

const NO_LABELS = [
  'Not yet',
  'Pakka?',
  'Think again',
  'Bears say yes',
  'Pretty please?',
];

export function WelcomeScreen({
  personName,
  birthdayDate,
  coverImageUrl,
  welcome,
  stickerUrl,
  showBearGifs = true,
  animationPreset,
  onOpen,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [noAttempts, setNoAttempts] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const enableRunaway = welcome?.enableRunawayNo !== false;

  const dodgeNoButton = () => {
    if (noAttempts >= NO_LABELS.length) {
      onOpen();
      return;
    }
    const nextAttempts = noAttempts + 1;
    setNoAttempts(nextAttempts);
    const angle = Math.random() * Math.PI * 2;
    const x = Math.round(Math.cos(angle) * 44);
    const y = Math.round(Math.sin(angle) * 18);
    setNoOffset({ x, y });
  };

  const surrendered = noAttempts >= NO_LABELS.length;
  const noButtonText = surrendered ? 'Okay, Yes ♡' : NO_LABELS[noAttempts];
  const resolvedSticker = stickerUrl || '/bears/bear-welcome.gif';
  const dateLabel = formatBirthdayDateDisplay(birthdayDate);

  return (
    <motion.section
      aria-label="Birthday issue cover"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -16 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip px-5 pb-7 pt-5 sm:px-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-14 lg:py-12"
      style={{ backgroundColor: 'var(--brand-bg)', color: 'var(--brand-ink)' }}
    >
      {/* Top tiny mobile pill header (desktop also shows it inside copy column) */}
      <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
        <StickerBadge icon="sparkle">Issue 01 · {personName}</StickerBadge>
        <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
          {dateLabel}
        </span>
      </div>

      {/* Polaroid Cover Portrait — fits cleanly above the fold on mobile! */}
      <div className="relative mx-auto my-2 w-full max-w-[260px] sm:max-w-[300px] lg:order-2 lg:col-span-5 lg:max-w-[410px]">
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14, rotate: shouldReduceMotion ? 0 : -2 }}
          animate={{ opacity: 1, y: 0, rotate: shouldReduceMotion ? 0 : -1.5 }}
          whileHover={shouldReduceMotion ? undefined : { rotate: 0, scale: 1.01 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="polaroid-card relative rounded-2xl p-2.5 pb-7 sm:p-3 sm:pb-9"
        >
          {/* Pastel washi tape pinned across top */}
          <WashiTape
            color="rose"
            rotate={-3}
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2"
          />

          <div className="relative aspect-[4/5] max-h-[42dvh] w-full overflow-hidden rounded-xl bg-black/5 lg:max-h-[560px]">
            {coverImageUrl ? (
              <img
                src={coverImageUrl}
                alt={`Cover portrait of ${personName}`}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center" style={{ backgroundColor: 'var(--brand-soft)' }}>
                <Heart className="mb-2 h-8 w-8 fill-current" style={{ color: 'var(--brand-primary)' }} />
                <span className="font-display text-4xl italic" style={{ color: 'var(--brand-primary)' }}>
                  {personName}
                </span>
              </div>
            )}
          </div>

          <div className={`mt-2.5 flex px-1 ${showBearGifs ? 'flex-col items-start pr-16 sm:pr-20 lg:pr-24' : 'items-center justify-between'}`}>
            <span className="font-display text-base italic leading-tight sm:text-lg" style={{ color: 'var(--brand-ink)' }}>
              Our birthday star
            </span>
            <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-primary)' }}>
              Fig. 01 ♡
            </span>
          </div>
        </motion.div>

        {/* Adorable peeking bear stamp sticker */}
        {showBearGifs && (
          <motion.div
            animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
            transition={animationPreset?.stickerTransition}
            className="absolute -bottom-3 -right-2 z-20 rounded-2xl border p-1 shadow-[0_8px_20px_rgba(43,31,28,0.12)] sm:-bottom-4 sm:-right-4 sm:p-1.5"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border-accent, var(--brand-border))',
            }}
          >
            <img
              src={resolvedSticker}
              alt="Cute birthday bear waving"
              className="h-11 w-11 object-contain sm:h-14 sm:w-14 lg:h-16 lg:w-16"
            />
          </motion.div>
        )}
      </div>

      {/* Editorial Copy & Thumb-Friendly Buttons */}
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center text-center lg:order-1 lg:col-span-7 lg:mx-0 lg:text-left">
        <div className="mb-6 hidden items-center gap-3 lg:flex">
          <StickerBadge icon="sparkle">No. 01 · Birthday Edition</StickerBadge>
          <span className="editorial-label" style={{ color: 'var(--brand-muted)' }}>
            {dateLabel}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mt-4 lg:mt-0"
        >
          <p className="editorial-label mb-2 text-[10px] sm:text-[11px]" style={{ color: 'var(--brand-primary)' }}>
            Dedicated to {personName} ♡
          </p>

          <h1 className="font-display mb-3 text-[2.25rem] font-medium leading-[1.04] tracking-tight sm:text-5xl lg:text-7xl">
            {welcome?.heading || 'A little surprise is waiting for you...'}
          </h1>

          <p
            className="mx-auto mb-6 max-w-md text-sm leading-relaxed sm:text-base lg:mx-0"
            style={{ color: 'var(--brand-muted)' }}
          >
            {noAttempts > 0
              ? 'Made just for your smile — open it already, bears are waiting inside.'
              : welcome?.subtitle ||
                'A sweet pocket scrapbook filled with portraits, a letter, wishes & mini games.'}
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <motion.button
              type="button"
              onClick={onOpen}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              className="group inline-flex min-h-[50px] w-full max-w-[290px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] shadow-[0_12px_26px_-10px_rgba(178,58,82,0.5)] transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: 'var(--brand-on-primary)',
              }}
            >
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{welcome?.buttonText || 'Open Your Surprise'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </motion.button>

            {enableRunaway && (
              <motion.button
                type="button"
                animate={{ x: noOffset.x, y: noOffset.y }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                onMouseEnter={() => {
                  if (!surrendered && !shouldReduceMotion) dodgeNoButton();
                }}
                onClick={dodgeNoButton}
                className="min-h-11 cursor-pointer rounded-full border px-5 py-2 editorial-label text-[10px] transition"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: surrendered ? 'var(--brand-primary)' : 'var(--brand-border)',
                  color: surrendered ? 'var(--brand-primary)' : 'var(--brand-muted)',
                }}
              >
                {noButtonText}
              </motion.button>
            )}
          </div>
        </motion.div>

        <p
          className="mt-6 hidden editorial-label text-[10px] lg:block"
          style={{ color: 'var(--brand-muted)' }}
        >
          Tap anywhere inside for tiny hearts · Curated with love
        </p>
      </div>

      {/* Tiny mobile bottom note */}
      <p
        className="mt-2 text-center editorial-label text-[9px] opacity-75 lg:hidden"
        style={{ color: 'var(--brand-muted)' }}
      >
        Made for mobile · Tap anywhere for hearts ♡
      </p>
    </motion.section>
  );
}
