import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const SYMBOLS = ['♥', '🐾', '✦', '♡', '✿'];
const COLORS = ['#c44569', '#e588a4', '#d8a448', '#b07cc6', '#c44569'];

/**
 * Lightweight tap/click micro-interaction: bursts tiny floating hearts, cat paws & sparkles
 * wherever the visitor taps on non-form areas.
 */
export function CuteTapHearts() {
  const shouldReduceMotion = useReducedMotion();
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;

    let idCounter = 1;
    const timeouts = new Set();

    const handlePointerDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'CANVAS' || tag === 'SELECT') return;
      if (e.target?.closest?.('[data-no-hearts="true"]')) return;

      const x = e.clientX;
      const y = e.clientY;
      const batch = Array.from({ length: 3 }, (_, idx) => {
        const angleOffset = (idx - 1) * 20 + (Math.random() - 0.5) * 10;
        return {
          id: `${idCounter++}-${idx}`,
          x,
          y,
          dx: angleOffset,
          dy: -44 - Math.random() * 24,
          symbol: SYMBOLS[(idCounter + idx) % SYMBOLS.length],
          color: COLORS[(idCounter + idx) % COLORS.length],
          size: 12 + Math.floor(Math.random() * 5),
        };
      });

      setBursts((prev) => [...prev.slice(-18), ...batch]);

      const t = setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id));
        setBursts((prev) => prev.filter((item) => !ids.has(item.id)));
        timeouts.delete(t);
      }, 900);
      timeouts.add(t);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, [shouldReduceMotion]);

  if (shouldReduceMotion || bursts.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 0.95, x: b.x - 6, y: b.y - 8, scale: 0.55 }}
            animate={{
              opacity: 0,
              x: b.x + b.dx,
              y: b.y + b.dy,
              scale: 1.15,
              rotate: b.dx > 0 ? 18 : -18,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 top-0 select-none leading-none"
            style={{ color: b.color, fontSize: `${b.size}px` }}
          >
            {b.symbol}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
