import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Gift, RotateCcw } from 'lucide-react';
import { StickerBadge } from './CuteDoodles';

const BOX_COLORS = [
  { wrap: '#fde2ea', ribbon: '#c44569', lid: '#f9ccd8' },
  { wrap: '#fdf0c9', ribbon: '#cf8e2d', lid: '#fae29e' },
  { wrap: '#dcf2e7', ribbon: '#3b8c6e', lid: '#bce5d1' },
];

const CHAR_MAP = {
  'panda-wave': '/characters/panda-wave.gif',
  'panda-happy': '/characters/panda-happy.gif',
  'cat-purr': '/characters/cat-purr.gif',
  'cat-pout': '/characters/cat-pout.gif',
  'trio-party': '/characters/trio-party.gif',
  'bear-letter': '/bears/bear-letter.gif',
  'bear-party': '/bears/bear-party.gif',
  'bear-gift': '/bears/bear-gift.gif',
};

const FALLBACK_GIFTS = [
  {
    id: 'bouquet',
    title: 'Rose & Lotus Bouquet',
    badge: 'Gift 01 · Flowers',
    character: 'panda-wave',
    message: 'A blooming virtual bouquet picked just for your birthday — fresh & sweet forever!',
  },
  {
    id: 'hug',
    title: 'Infinite Teddy Hug Pass',
    badge: 'Gift 02 · Warmth',
    character: 'bear-letter',
    message: 'Redeemable for unlimited warm hugs, head pats, and instant comfort anytime.',
  },
  {
    id: 'promise',
    title: 'A Special Promise',
    badge: 'Gift 03 · Forever',
    character: 'cat-purr',
    message: 'Promise to listen to all your stories, share the best snacks & cheer loudest for you.',
  },
];

/**
 * 3 Mystery Gift Boxes guarded by Panda, Bear & Cat — tap each box to shake & unwrap!
 */
export function MysteryGiftsSection({ giftBoxes, onUnbox }) {
  const shouldReduceMotion = useReducedMotion();
  const boxes = Array.isArray(giftBoxes) && giftBoxes.length === 3 ? giftBoxes : FALLBACK_GIFTS;
  const [openedMap, setOpenedMap] = useState({});

  const openBox = (id) => {
    if (openedMap[id]) return;
    setOpenedMap((prev) => ({ ...prev, [id]: true }));
    onUnbox?.();
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([20, 20, 35]);
  };

  const anyOpened = Object.keys(openedMap).length > 0;

  return (
    <section
      id="gifts"
      aria-labelledby="gifts-heading"
      className="border-b py-12 sm:py-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <StickerBadge icon="sparkle" className="mb-2.5">
              Mystery Unbox
            </StickerBadge>
            <h2 id="gifts-heading" className="font-kawaii text-3xl font-semibold sm:text-4xl">
              3 Mystery Gift Boxes
            </h2>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
              Tap each wrapped box to unwrap your Panda, Bear &amp; Cat gifts!
            </p>
          </div>
          {anyOpened && (
            <button
              type="button"
              onClick={() => setOpenedMap({})}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 font-kawaii text-xs font-medium"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Wrap Again
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
          {boxes.map((box, idx) => {
            const opened = Boolean(openedMap[box.id]);
            const palette = BOX_COLORS[idx % BOX_COLORS.length];
            const charImg = CHAR_MAP[box.character] || '/characters/panda-wave.gif';

            return (
              <motion.div
                key={box.id}
                layout
                className="keepsake-card flex flex-col overflow-hidden rounded-[26px] p-5 text-center"
              >
                {!opened ? (
                  <button
                    type="button"
                    onClick={() => openBox(box.id)}
                    aria-label={`Open mystery gift box ${idx + 1}: ${box.badge}`}
                    className="group flex flex-1 cursor-pointer flex-col items-center justify-center py-3 focus-visible:outline-none focus-visible:ring-2"
                  >
                    <motion.div
                      animate={shouldReduceMotion ? undefined : { rotate: [-2, 2, -2] }}
                      transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.35 }}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.08, rotate: 4 }}
                      className="relative mb-4 flex h-24 w-24 items-center justify-center"
                    >
                      {/* Wrapped Box SVG */}
                      <svg viewBox="0 0 110 110" className="h-24 w-24 drop-shadow-sm" aria-hidden="true">
                        {/* Box base */}
                        <rect x="16" y="46" width="78" height="52" rx="10" fill={palette.wrap} stroke="#342322" strokeOpacity="0.14" strokeWidth="2" />
                        <rect x="48" y="46" width="14" height="52" fill={palette.ribbon} />
                        {/* Lid */}
                        <rect x="11" y="30" width="88" height="20" rx="8" fill={palette.lid} stroke="#342322" strokeOpacity="0.14" strokeWidth="2" />
                        <rect x="48" y="30" width="14" height="20" fill={palette.ribbon} />
                        {/* Cute bow loops */}
                        <ellipse cx="42" cy="24" rx="15" ry="9" fill={palette.ribbon} transform="rotate(-18 42 24)" />
                        <ellipse cx="68" cy="24" rx="15" ry="9" fill={palette.ribbon} transform="rotate(18 68 24)" />
                        <circle cx="55" cy="27" r="7" fill="#fffaf8" stroke={palette.ribbon} strokeWidth="3" />
                      </svg>
                    </motion.div>
                    <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                      {box.badge}
                    </span>
                    <span className="font-kawaii mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold" style={{ backgroundColor: palette.wrap, color: '#342322' }}>
                      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                      Tap to Unwrap
                    </span>
                  </button>
                ) : (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="flex flex-1 flex-col items-center justify-center py-2"
                  >
                    <img src={charImg} alt="" className="mb-2 h-20 w-20 object-contain" />
                    <span className="editorial-label mb-1 text-[9px]" style={{ color: 'var(--brand-primary)' }}>
                      {box.badge}
                    </span>
                    <h3 className="font-kawaii mb-1.5 text-lg font-semibold leading-snug">
                      {box.title}
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--brand-muted)' }}>
                      {box.message}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
