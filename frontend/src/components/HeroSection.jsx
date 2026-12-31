import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { formatBirthdayDateDisplay } from '../lib/timezoneCountdown';
import { StickerBadge, WashiTape } from './CuteDoodles';

export function HeroSection({ data, stickerUrl, showBearGifs = true, animationPreset }) {
  const shouldReduceMotion = useReducedMotion();
  const profileUrl = resolveMediaUrl(data.profilePhotoUrl);
  const formattedDate = formatBirthdayDateDisplay(data.birthdayDate);
  const resolvedSticker = stickerUrl || '/bears/bear-party.gif';

  return (
    <header
      id="top"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-14">
        {/* Top editorial index line */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2.5 sm:mb-8">
          <StickerBadge icon="sparkle">01 / Opening Portrait</StickerBadge>
          <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            {formattedDate}
          </span>
        </div>

        {/* Display Masthead Headline */}
        <motion.h1
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={animationPreset?.cardTransition || { duration: 0.55 }}
          className="font-display mb-8 text-[2.9rem] font-medium leading-[0.98] tracking-tight sm:mb-12 sm:text-7xl lg:text-[5.8rem]"
        >
          Happy Birthday,{' '}
          <span className="italic font-normal" style={{ color: 'var(--brand-primary)' }}>
            {data.personName}.
          </span>
        </motion.h1>

        {/* Asymmetric Editorial Spread */}
        <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-12 lg:gap-14">
          {/* Cute Polaroid Portrait Column */}
          <div className="mx-auto w-full max-w-[330px] sm:max-w-[380px] lg:col-span-5 lg:mx-0 lg:max-w-none">
            {profileUrl ? (
              <figure className="relative">
                <div className="polaroid-card relative rounded-2xl p-2.5 pb-6 sm:p-3 sm:pb-7 lg:-rotate-1 lg:transition-transform lg:duration-500 lg:hover:rotate-0">
                  <WashiTape
                    color="gold"
                    rotate={-4}
                    className="absolute -top-3 left-1/2 z-10 -translate-x-1/2"
                  />
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-black/5">
                    <img
                      src={profileUrl}
                      alt={`${data.personName}'s portrait`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between px-1">
                    <span className="font-display text-lg italic" style={{ color: 'var(--brand-ink)' }}>
                      Golden Hour
                    </span>
                    <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-primary)' }}>
                      Plate 00 ♡
                    </span>
                  </figcaption>
                </div>

                {/* Floating sparkle corner badge */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 -left-3 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm"
                  style={{
                    backgroundColor: 'var(--brand-surface)',
                    borderColor: 'var(--brand-border-accent, var(--brand-border))',
                    color: 'var(--brand-primary)',
                  }}
                >
                  <Sparkles className="h-4 w-4" />
                </span>
              </figure>
            ) : (
              showBearGifs && (
                <div
                  className="polaroid-card flex aspect-[4/5] items-center justify-center rounded-2xl p-8"
                >
                  <img
                    src={resolvedSticker}
                    alt="Celebrating birthday bears"
                    className="h-44 w-44 object-contain"
                  />
                </div>
              )
            )}
          </div>

          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-between lg:col-span-7 lg:pt-6">
            <motion.blockquote
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="font-display mb-6 border-l-2 pl-5 text-2xl font-normal italic leading-snug sm:mb-8 sm:pl-6 sm:text-4xl"
              style={{
                borderColor: 'var(--brand-primary)',
                color: 'var(--brand-ink)',
              }}
            >
              &ldquo;{data.shortGreeting}&rdquo;
            </motion.blockquote>

            <motion.p
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mb-8 max-w-xl text-base leading-relaxed sm:mb-10 sm:text-lg sm:leading-8"
              style={{ color: 'var(--brand-muted)' }}
            >
              {data.mainMessage}
            </motion.p>

            {/* Cute Rounded Metadata Ledger */}
            <dl
              className="grid grid-cols-2 gap-4 rounded-2xl border p-5 sm:grid-cols-3 sm:gap-6 sm:p-6"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <div>
                <dt className="editorial-label mb-1 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                  Honoree
                </dt>
                <dd className="font-display text-xl font-medium">{data.personName}</dd>
              </div>
              <div>
                <dt className="editorial-label mb-1 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                  Date
                </dt>
                <dd className="font-display text-xl font-medium">{formattedDate}</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="editorial-label mb-1 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                  From
                </dt>
                <dd className="font-display text-xl font-medium italic" style={{ color: 'var(--brand-primary)' }}>
                  {data.senderName}
                </dd>
              </div>
            </dl>

            {/* Adorable Bear Editors' Stamp Card */}
            {showBearGifs && profileUrl && (
              <div
                className="keepsake-card mt-6 flex w-full items-center gap-4 rounded-2xl border border-dashed px-4 py-3 sm:mt-8 sm:w-fit"
                style={{
                  borderColor: 'var(--brand-border-accent, var(--brand-border))',
                }}
              >
                <motion.img
                  src={resolvedSticker}
                  alt="Cheering birthday bears"
                  animate={shouldReduceMotion ? undefined : animationPreset?.stickerAnimate}
                  transition={animationPreset?.stickerTransition}
                  className="h-14 w-14 shrink-0 object-contain"
                />
                <div>
                  <span className="editorial-label block text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                    Editors&apos; Stamp ♡
                  </span>
                  <span className="font-display text-base italic sm:text-lg" style={{ color: 'var(--brand-muted)' }}>
                    Cheering for your brightest year yet.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
