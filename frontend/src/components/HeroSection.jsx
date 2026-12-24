import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { formatBirthdayDateDisplay } from '../lib/timezoneCountdown';

export function HeroSection({ data, stickerUrl, showBearGifs = true, animationPreset }) {
  const shouldReduceMotion = useReducedMotion();
  const profileUrl = resolveMediaUrl(data.profilePhotoUrl);
  const formattedDate = formatBirthdayDateDisplay(data.birthdayDate);
  const resolvedSticker = stickerUrl || '/bears/bear-party.gif';

  return (
    <header
      className="relative overflow-hidden border-b px-4 pb-14 pt-16 sm:px-6 sm:pb-24 sm:pt-24"
      style={{
        borderColor: 'var(--brand-border)',
        background:
          'linear-gradient(180deg, var(--brand-soft) 0%, var(--brand-bg) 100%)',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        {profileUrl ? (
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={animationPreset?.cardTransition || { duration: 0.6 }}
            className="relative mb-7"
          >
            <div
              className="relative h-36 w-36 overflow-hidden rounded-full border-4 shadow-xl sm:h-44 sm:w-44"
              style={{ borderColor: 'var(--brand-surface)' }}
            >
              <img
                src={profileUrl}
                alt={`${data.personName}'s portrait`}
                className="h-full w-full object-cover"
              />
            </div>
            {showBearGifs && (
              <motion.img
                src={resolvedSticker}
                alt="Cheering birthday bears"
                animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                transition={animationPreset?.stickerTransition}
                className="absolute -bottom-3 -right-10 h-20 w-20 object-contain drop-shadow-sm sm:-right-12 sm:h-24 sm:w-24"
              />
            )}
          </motion.div>
        ) : (
          showBearGifs && (
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={animationPreset?.cardTransition || { duration: 0.6 }}
              className="mb-4"
            >
              <motion.img
                src={resolvedSticker}
                alt="Cute cheering birthday bears"
                animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                transition={animationPreset?.stickerTransition}
                className="h-32 w-32 object-contain sm:h-40 sm:w-40"
              />
            </motion.div>
          )
        )}

        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium shadow-xs"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
            color: 'var(--brand-primary)',
          }}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>{formattedDate}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="font-display mb-6 max-w-4xl text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl"
        >
          Happy Birthday,{' '}
          <span className="italic" style={{ color: 'var(--brand-primary)' }}>
            {data.personName}
          </span>
          !
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="mb-5 max-w-2xl text-lg font-medium sm:text-xl"
          style={{ color: 'var(--brand-ink)' }}
        >
          {data.shortGreeting}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28 }}
          className="max-w-2xl text-base leading-relaxed sm:text-lg"
          style={{ color: 'var(--brand-muted)' }}
        >
          {data.mainMessage}
        </motion.p>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex items-center gap-2 text-xs uppercase tracking-[0.2em]"
          style={{ color: 'var(--brand-muted)' }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
          <span>Scroll down to celebrate</span>
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
        </motion.div>
      </div>
    </header>
  );
}
