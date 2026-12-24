import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles, Star } from 'lucide-react';

const ITEMS = [
  { left: '6%', top: '18%', delay: 0, dur: 6.5 },
  { left: '88%', top: '22%', delay: 1.1, dur: 7.2 },
  { left: '12%', top: '52%', delay: 0.6, dur: 6.8 },
  { left: '91%', top: '58%', delay: 1.7, dur: 7.5 },
  { left: '8%', top: '82%', delay: 0.9, dur: 6.2 },
  { left: '86%', top: '85%', delay: 0.3, dur: 7.0 },
];

export function AmbientEffectsOverlay({ effect = 'stars-hearts' }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion || effect === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {ITEMS.map((item, idx) => {
        if (effect === 'floating-balloons') {
          const colors = ['var(--brand-primary)', '#f4a261', '#84a59d', '#e9c46a'];
          const color = colors[idx % colors.length];
          return (
            <motion.div
              key={idx}
              className="absolute opacity-35"
              style={{ left: item.left, top: item.top }}
              animate={{ y: [0, -28, 0], x: [0, idx % 2 === 0 ? 10 : -10, 0] }}
              transition={{ duration: item.dur, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg width="26" height="36" viewBox="0 0 60 88" fill="none">
                <ellipse cx="30" cy="28" rx="22" ry="26" fill={color} />
                <path d="M30 56 Q27 70 31 85" stroke={color} strokeWidth="2" />
              </svg>
            </motion.div>
          );
        }

        if (effect === 'sparkle-confetti') {
          return (
            <motion.div
              key={idx}
              className="absolute opacity-45"
              style={{ left: item.left, top: item.top, color: 'var(--brand-primary)' }}
              animate={{ rotate: [0, 180, 360], scale: [0.85, 1.2, 0.85] }}
              transition={{ duration: item.dur, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
            </motion.div>
          );
        }

        // Default: stars-hearts
        const isHeart = idx % 2 === 0;
        return (
          <motion.div
            key={idx}
            className="absolute opacity-35"
            style={{ left: item.left, top: item.top, color: 'var(--brand-primary)' }}
            animate={{ y: [0, -16, 0], opacity: [0.22, 0.5, 0.22] }}
            transition={{ duration: item.dur, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
          >
            {isHeart ? (
              <Heart className="h-4 w-4 fill-current" />
            ) : (
              <Star className="h-4 w-4 fill-current" />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
