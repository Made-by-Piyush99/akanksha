import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock, PartyPopper, HeartHandshake } from 'lucide-react';
import { calculateBirthdayCountdown, formatBirthdayDateDisplay } from '../lib/timezoneCountdown';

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
    <section aria-labelledby="countdown-heading" className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl border p-8 text-center shadow-sm sm:p-12"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div
          className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--brand-soft)',
            color: 'var(--brand-primary)',
          }}
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{timezone}</span>
        </div>

        {countdown.status === 'upcoming' && (
          <>
            <h2 id="countdown-heading" className="font-display mb-3 text-3xl font-semibold sm:text-4xl">
              Counting Down to {personName}&apos;s Day
            </h2>
            <p className="mb-8 text-sm sm:text-base" style={{ color: 'var(--brand-muted)' }}>
              Until {formatBirthdayDateDisplay(birthdayDate)} arrives
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {units.map((u) => (
                <div
                  key={u.label}
                  className="rounded-2xl border px-4 py-5"
                  style={{
                    backgroundColor: 'var(--brand-bg)',
                    borderColor: 'var(--brand-border)',
                  }}
                >
                  <div
                    className="font-mono-num text-3xl font-semibold sm:text-5xl"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    {String(u.value).padStart(2, '0')}
                  </div>
                  <div
                    className="mt-1.5 text-xs font-medium uppercase tracking-widest"
                    style={{ color: 'var(--brand-muted)' }}
                  >
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {countdown.status === 'today' && (
          <div className="py-4">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
            >
              <PartyPopper className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 id="countdown-heading" className="font-display mb-3 text-3xl font-semibold sm:text-5xl">
              Today is the Big Day!
            </h2>
            <p className="mx-auto max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: 'var(--brand-muted)' }}>
              It is officially {personName}&apos;s birthday today! Wishing you endless joy, cake, and
              unforgettable moments.
            </p>
          </div>
        )}

        {countdown.status === 'past' && (
          <div className="py-4">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
            >
              <HeartHandshake className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 id="countdown-heading" className="font-display mb-3 text-3xl font-semibold sm:text-4xl">
              The Celebration Lives On
            </h2>
            <p className="mx-auto max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: 'var(--brand-muted)' }}>
              It has been {countdown.daysSince} {countdown.daysSince === 1 ? 'day' : 'days'} since{' '}
              {formatBirthdayDateDisplay(birthdayDate)}, and these memories are always here to make
              you smile.
            </p>
          </div>
        )}
      </motion.div>
    </section>
  );
}
