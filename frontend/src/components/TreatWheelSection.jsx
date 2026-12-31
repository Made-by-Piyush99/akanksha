import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { StickerBadge } from './CuteDoodles';

const FALLBACK_PRIZES = [
  { label: 'Coffee Date', color: '#f9ccd8' },
  { label: 'Ice Cream', color: '#fae4b0' },
  { label: 'Pizza Party', color: '#cdebdc' },
  { label: 'Movie Night', color: '#dfd2f2' },
  { label: 'Long Drive', color: '#fbd8c3' },
  { label: 'Chocolate Box', color: '#f7d6e6' },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

/**
 * Spin the Birthday Treat Wheel — "Aaj ka treat kya?"
 */
export function TreatWheelSection({ wheelPrizes, onWin }) {
  const shouldReduceMotion = useReducedMotion();
  const prizes = Array.isArray(wheelPrizes) && wheelPrizes.length >= 4 ? wheelPrizes : FALLBACK_PRIZES;
  const sliceDeg = 360 / prizes.length;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    const pickedIdx = Math.floor(Math.random() * prizes.length);
    // Align center of pickedIdx slice under top pointer (0 deg)
    const sliceCenter = pickedIdx * sliceDeg + sliceDeg / 2;
    const baseTurns = shouldReduceMotion ? 360 : 5 * 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const targetMod = (360 - sliceCenter + 360) % 360;
    const delta = baseTurns + ((targetMod - currentMod + 360) % 360);
    setRotation((prev) => prev + delta);

    setTimeout(() => {
      setSpinning(false);
      setWinner(prizes[pickedIdx]);
      onWin?.();
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([25, 25, 45]);
    }, shouldReduceMotion ? 300 : 3500);
  };

  return (
    <section
      aria-labelledby="wheel-heading"
      className="border-b py-12 sm:py-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-5 sm:px-8 md:grid-cols-12">
        {/* Left Copy + Result Card */}
        <div className="text-center md:col-span-5 md:text-left">
          <StickerBadge icon="sparkle" className="mb-2.5">
            Treat Wheel 🎡
          </StickerBadge>
          <h2 id="wheel-heading" className="font-kawaii mb-2 text-3xl font-semibold sm:text-4xl">
            Aaj ka treat kya?
          </h2>
          <p className="mx-auto mb-5 max-w-sm text-xs leading-relaxed sm:text-sm md:mx-0" style={{ color: 'var(--brand-muted)' }}>
            Spin the pastel wheel to lock in your birthday treat — jo aaye wo pakka milega!
          </p>

          <button
            type="button"
            disabled={spinning}
            onClick={spinWheel}
            className="kawaii-btn inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-7 py-3 font-kawaii text-sm font-semibold disabled:opacity-70"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {spinning ? 'Spinning...' : winner ? 'Spin Again!' : 'Spin the Wheel!'}
          </button>

          {winner && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="keepsake-card mt-5 flex items-center gap-3.5 rounded-2xl p-4 text-left"
            >
              <img src="/characters/panda-happy.gif" alt="" className="h-14 w-14 shrink-0 object-contain" />
              <div>
                <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-primary)' }}>
                  Locked Treat ♡
                </span>
                <p className="font-kawaii text-xl font-semibold">{winner.label}</p>
                <p className="text-[11px]" style={{ color: 'var(--brand-muted)' }}>
                  Screenshot bhejo aur redeem kar lo!
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Crisp SVG Wheel */}
        <div className="flex flex-col items-center md:col-span-7">
          <div className="relative flex w-full max-w-[310px] items-center justify-center sm:max-w-[340px]">
            {/* Top pointer triangle */}
            <div
              aria-hidden="true"
              className="absolute -top-2 z-20 h-0 w-0 border-l-[13px] border-r-[13px] border-t-[24px] border-l-transparent border-r-transparent drop-shadow-sm"
              style={{ borderTopColor: 'var(--brand-primary)' }}
            />

            <motion.div
              animate={{ rotate: rotation }}
              transition={{ duration: shouldReduceMotion ? 0.2 : 3.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full rounded-full border-[6px] border-white bg-white p-1 shadow-[0_16px_38px_rgba(196,69,105,0.22)]"
            >
              <svg viewBox="0 0 300 300" className="h-auto w-full" aria-hidden="true">
                {prizes.map((slice, idx) => {
                  const start = idx * sliceDeg;
                  const end = (idx + 1) * sliceDeg;
                  const mid = start + sliceDeg / 2;
                  const textPos = polarToCartesian(150, 150, 96, mid);
                  const shortLabel = slice.label.length > 13 ? `${slice.label.slice(0, 12)}…` : slice.label;

                  return (
                    <g key={`${slice.label}-${idx}`}>
                      <path
                        d={slicePath(150, 150, 146, start, end)}
                        fill={slice.color}
                        stroke="#ffffff"
                        strokeWidth="2.5"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill="#342322"
                        fontSize="11.5"
                        fontWeight="700"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid + 90}, ${textPos.x}, ${textPos.y})`}
                        style={{ fontFamily: 'var(--font-kawaii)' }}
                      >
                        {shortLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="150" cy="150" r="146" fill="none" stroke="var(--brand-border)" strokeWidth="2" />
              </svg>
            </motion.div>

            {/* Chunky Center Spin Button */}
            <button
              type="button"
              disabled={spinning}
              onClick={spinWheel}
              aria-label="Spin birthday treat wheel"
              className="font-kawaii absolute z-10 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-4 border-white text-xs font-bold uppercase tracking-wider shadow-[0_6px_16px_rgba(196,69,105,0.38)] transition hover:scale-105 active:scale-95"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
            >
              {spinning ? '•••' : 'SPIN'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
