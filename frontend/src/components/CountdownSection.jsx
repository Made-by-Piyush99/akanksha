import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { calculateBirthdayCountdown, formatBirthdayDateDisplay } from '../lib/timezoneCountdown';
import { StickerBadge } from './CuteDoodles';

export function CountdownSection({ birthdayDate, timezone, personName }) {
  const shouldReduceMotion = useReducedMotion();
  const [countdown, setCountdown] = useState(() =>
    calculateBirthdayCountdown(birthdayDate, timezone)
  );

  useEffect(() => {
    setCountdown(calculateBirthdayCountdown(birthdayDate, timezone));
    const timer = setInterval(() => {
      setCountdown(calculateBirthdayCountdown(birthdayDate, timezone));
    }, 1000);
    return () => clearInterval(timer);
  }, [birthdayDate, timezone]);

  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <section
      aria-labelledby="countdown-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <StickerBadge icon="heart" className="mb-3">
              02 / Almanac
            </StickerBadge>
            <h2 id="countdown-heading" className="font-display text-3xl font-medium sm:text-5xl">
              {countdown.status === 'upcoming' && (
                <>
                  Counting down to <span className="italic">{personName}&apos;s</span> day
                </>
              )}
              {countdown.status === 'today' && (
                <>
                  Today is the <span className="italic">big day.</span>
                </>
              )}
              {countdown.status === 'past' && (
                <>
                  The celebration <span className="italic">lives on.</span>
                </>
              )}
            </h2>
          </div>
          <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            {formatBirthdayDateDisplay(birthdayDate)} · {timezone}
          </span>
        </div>

        {/* Cute Keepsake Ticket Stub Counter */}
        <div
          className="keepsake-card relative overflow-hidden rounded-3xl"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <span className="ticket-notch-left" aria-hidden="true" />
          <span className="ticket-notch-right" aria-hidden="true" />

          {countdown.status === 'upcoming' && (
            <div className="grid grid-cols-2 sm:grid-cols-4">
              {units.map((u, idx) => {
                const dividerClasses = [
                  'border-r border-b sm:border-b-0',
                  'border-b sm:border-b-0 sm:border-r',
                  'border-r',
                  '',
                ][idx];

                return (
                  <div
                    key={u.label}
                    className={`flex flex-col items-center justify-center py-7 text-center sm:py-11 ${dividerClasses}`}
                    style={{ borderColor: 'var(--brand-border)' }}
                  >
                    <div
                      className="font-display text-5xl font-medium tabular-nums sm:text-7xl"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      {String(u.value).padStart(2, '0')}
                    </div>
                    <div className="editorial-label mt-1.5 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                      {u.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {countdown.status === 'today' && (
            <div className="px-6 py-10 text-center">
              <p className="font-display text-2xl italic leading-relaxed sm:text-3xl">
                It is officially {personName}&apos;s birthday today — wishing you cake, warmth, and
                the sweetest memories ♡
              </p>
            </div>
          )}

          {countdown.status === 'past' && (
            <div className="px-6 py-10 text-center">
              <p className="font-display text-2xl italic leading-relaxed sm:text-3xl">
                {countdown.daysSince} {countdown.daysSince === 1 ? 'day' : 'days'} since{' '}
                {formatBirthdayDateDisplay(birthdayDate)}, and every memory remains in print ♡
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
