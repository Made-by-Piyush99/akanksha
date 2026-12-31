import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { StickerBadge } from './CuteDoodles';

/**
 * Playful "How Cute Is Akanksha?" Slider — breaks past 100% into 1000% ∞!!
 */
export function CuteMeterSection({ personName = 'Akanksha', onMaxBurst }) {
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(55);
  const [broken, setBroken] = useState(false);
  const burstFiredRef = useRef(false);

  const handleChange = (e) => {
    const next = Number(e.target.value);
    setValue(next);
    if (next >= 98 && !broken) {
      setBroken(true);
      if (!burstFiredRef.current) {
        burstFiredRef.current = true;
        onMaxBurst?.();
        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([30, 20, 50]);
      }
    }
  };

  const resetMeter = () => {
    setValue(50);
    setBroken(false);
    burstFiredRef.current = false;
  };

  let moodImg = '/characters/cat-pout.gif';
  let moodText = 'Hmm... itna kam? Thoda aur right drag karo!';
  if (broken) {
    moodImg = '/characters/trio-party.gif';
    moodText = `Meter hi toot gaya! ${personName} is officially 1000% ∞ cutest!!`;
  } else if (value >= 75) {
    moodImg = '/characters/panda-happy.gif';
    moodText = 'Bilkul sahi ja rahe ho — aur kheench do!';
  } else if (value >= 40) {
    moodImg = '/characters/panda-wave.gif';
    moodText = 'Aur zyada cute hai! Right side drag karo ♡';
  }

  return (
    <section
      aria-labelledby="cute-meter-heading"
      className="border-b py-12 sm:py-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <div
          className={`keepsake-card rounded-[28px] p-6 text-center sm:p-8 ${
            broken && !shouldReduceMotion ? 'animate-cute-shake' : ''
          }`}
        >
          <StickerBadge icon="heart" className="mb-3">
            Cute-O-Meter
          </StickerBadge>
          <h2 id="cute-meter-heading" className="font-kawaii mb-2 text-2xl font-semibold sm:text-3xl">
            How cute is {personName}?
          </h2>

          <motion.img
            key={moodImg}
            src={moodImg}
            alt="Reacting cute buddy"
            initial={{ scale: 0.85, opacity: 0.7 }}
            animate={{ scale: broken ? 1.1 : 1, opacity: 1 }}
            className="mx-auto my-2 h-24 w-24 object-contain sm:h-28 sm:w-28"
          />

          <div
            className="font-kawaii mb-2 text-4xl font-bold tabular-nums sm:text-5xl"
            style={{ color: 'var(--brand-primary)' }}
          >
            {broken ? '1000% ∞!' : `${value}%`}
          </div>

          <p className="mb-5 text-xs font-medium sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
            {moodText}
          </p>

          <div data-no-hearts="true" className="mx-auto max-w-md px-1">
            <label htmlFor="cuteness-range" className="sr-only">
              Slide to measure how cute {personName} is
            </label>
            <input
              id="cuteness-range"
              type="range"
              min={0}
              max={100}
              value={broken ? 100 : value}
              onChange={handleChange}
              className="cute-slider w-full cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between editorial-label text-[9px]" style={{ color: 'var(--brand-muted)' }}>
              <span>Cute</span>
              <span>Super Cute</span>
              <span>{broken ? 'OVERLOAD!' : 'Max?'}</span>
            </div>
          </div>

          {broken && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onMaxBurst?.()}
                className="kawaii-btn inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 font-kawaii text-xs font-semibold"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Celebrate Again!
              </button>
              <button
                type="button"
                onClick={resetMeter}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-kawaii text-xs font-medium"
                style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
