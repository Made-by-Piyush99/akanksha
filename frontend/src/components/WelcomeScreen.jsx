import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Gift } from 'lucide-react';

const BALLOONS = [
  { left: '8%', delay: 0, duration: 7.5, color: 'var(--brand-primary)', size: 54 },
  { left: '22%', delay: 1.2, duration: 8.5, color: '#f4a261', size: 46 },
  { left: '76%', delay: 0.6, duration: 8, color: '#e9c46a', size: 50 },
  { left: '89%', delay: 1.8, duration: 7.2, color: '#84a59d', size: 44 },
];

const STARS = [
  { top: '14%', left: '16%', delay: 0.2 },
  { top: '22%', left: '82%', delay: 0.8 },
  { top: '70%', left: '12%', delay: 1.1 },
  { top: '75%', left: '85%', delay: 0.4 },
  { top: '38%', left: '9%', delay: 1.5 },
  { top: '42%', left: '90%', delay: 0.9 },
];

const NO_LABELS = [
  'Not Yet',
  'Are you sure?',
  'Think again!',
  'Bears say YES!',
  'Pretty please?',
];

export function WelcomeScreen({
  personName,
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
    const x = Math.round(Math.cos(angle) * 58);
    const y = Math.round(Math.sin(angle) * 28);
    setNoOffset({ x, y });
  };

  const surrendered = noAttempts >= NO_LABELS.length;
  const noButtonText = surrendered ? 'Okay, YES!' : NO_LABELS[noAttempts];
  const resolvedSticker = stickerUrl || '/bears/bear-welcome.gif';

  return (
    <motion.section
      aria-label="Birthday surprise welcome"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.03 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-10 text-center sm:px-6 sm:py-16"
      style={{
        background:
          'radial-gradient(circle at 50% 30%, var(--brand-soft) 0%, var(--brand-bg) 68%)',
      }}
    >
      {/* Decorative floating balloons */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {BALLOONS.map((b, idx) => (
          <motion.div
            key={idx}
            className="absolute -bottom-24 opacity-75"
            style={{ left: b.left }}
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: [0, -760],
                    x: [0, idx % 2 === 0 ? 18 : -18, 0],
                  }
            }
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <svg
              width={b.size}
              height={b.size * 1.45}
              viewBox="0 0 60 88"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse cx="30" cy="28" rx="22" ry="26" fill={b.color} fillOpacity="0.85" />
              <ellipse cx="22" cy="19" rx="5" ry="9" fill="#ffffff" fillOpacity="0.35" />
              <path d="M27 54 L33 54 L30 58 Z" fill={b.color} />
              <path
                d="M30 58 Q 25 70, 31 86"
                stroke="var(--brand-muted)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          </motion.div>
        ))}

        {STARS.map((star, idx) => (
          <motion.div
            key={`star-${idx}`}
            className="absolute"
            style={{ top: star.top, left: star.left, color: 'var(--brand-primary)' }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.45 }
                : { opacity: [0.25, 0.85, 0.25], scale: [0.9, 1.18, 0.9] }
            }
            transition={{
              duration: 3.2,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Sparkles className="h-5 w-5" />
          </motion.div>
        ))}
      </div>

      {/* Central Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="relative z-10 w-full max-w-lg rounded-3xl border px-6 py-10 shadow-xl backdrop-blur-sm sm:px-12 sm:py-14"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        {showBearGifs ? (
          <motion.div
            animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
            transition={animationPreset?.stickerTransition}
            className="mx-auto mb-3 flex justify-center"
          >
            <img
              src={resolvedSticker}
              alt="Cute birthday bear waving hello"
              className="h-32 w-32 object-contain sm:h-40 sm:w-40"
            />
          </motion.div>
        ) : (
          <div
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--brand-soft)',
              color: 'var(--brand-primary)',
            }}
          >
            <Gift className="h-7 w-7" aria-hidden="true" />
          </div>
        )}

        <p
          className="mb-2 text-xs font-semibold uppercase tracking-[0.22em]"
          style={{ color: 'var(--brand-primary)' }}
        >
          Especially For {personName}
        </p>

        <h1 className="font-display mb-4 text-3xl font-semibold leading-tight sm:text-5xl">
          {welcome?.heading || 'A little surprise is waiting for you...'}
        </h1>

        <p className="mb-8 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-muted)' }}>
          {noAttempts > 0
            ? 'The birthday bears already wrapped your gift — tap Yes to unwrap!'
            : welcome?.subtitle ||
              'Are you ready to unwrap a cute collection of memories, mini-games, and wishes?'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            onClick={onOpen}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold shadow-lg transition-shadow hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:text-base"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {welcome?.buttonText || 'Open Your Surprise'}
          </motion.button>

          {enableRunaway && (
            <motion.button
              type="button"
              animate={{ x: noOffset.x, y: noOffset.y }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              onMouseEnter={() => {
                if (!surrendered && !shouldReduceMotion) dodgeNoButton();
              }}
              onClick={dodgeNoButton}
              className="min-h-11 cursor-pointer rounded-full border px-5 py-2.5 text-xs font-semibold transition sm:text-sm"
              style={{
                backgroundColor: surrendered ? 'var(--brand-soft)' : 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
                color: surrendered ? 'var(--brand-primary)' : 'var(--brand-muted)',
              }}
            >
              {noButtonText}
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.section>
  );
}
