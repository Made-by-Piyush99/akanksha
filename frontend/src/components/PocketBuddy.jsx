import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

const BUDDIES = [
  { img: '/characters/cat-purr.gif', name: 'Mochi Cat' },
  { img: '/characters/panda-wave.gif', name: 'Boba Panda' },
  { img: '/bears/bear-party.gif', name: 'Teddy Bear' },
];

/**
 * Cute floating Panda/Cat/Bear corner buddy — tap for a sweet compliment bubble!
 */
export function PocketBuddy({ personName = 'Akanksha' }) {
  const shouldReduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  const messages = [
    `Meow! Happy Birthday ${personName}! ♡`,
    'Panda hug delivered right to your screen!',
    'Tap your photo rings above for IG Stories ✨',
    'Spin the Treat Wheel — coffee ya ice cream?',
    'Don’t forget to save your Birthday Card PNG!',
  ];

  const buddy = BUDDIES[msgIdx % BUDDIES.length];

  const handleTap = () => {
    if (!open) {
      setOpen(true);
    } else {
      setMsgIdx((i) => i + 1);
    }
  };

  return (
    <div
      data-no-hearts="true"
      className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.85rem)] left-[max(0.75rem,env(safe-area-inset-left))] z-40 flex flex-col items-start gap-2 md:bottom-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key={msgIdx}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="relative max-w-[205px] rounded-2xl border px-3.5 py-2.5 shadow-[0_10px_24px_rgba(52,35,34,0.14)]"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border-accent)',
              color: 'var(--brand-ink)',
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Hide buddy message"
              className="absolute -right-2 -top-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border bg-white text-[10px]"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
            >
              <X className="h-3 w-3" />
            </button>
            <p className="font-kawaii text-xs font-medium leading-snug">
              {messages[msgIdx % messages.length]}
            </p>
            <span className="mt-1 block editorial-label text-[8px]" style={{ color: 'var(--brand-primary)' }}>
              {buddy.name} · Tap again
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleTap}
        aria-label={`Tap ${buddy.name} for a cute message`}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
        animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 bg-white shadow-[0_8px_20px_rgba(196,69,105,0.25)] focus-visible:outline-none focus-visible:ring-2"
        style={{ borderColor: 'var(--brand-border-accent)' }}
      >
        <img src={buddy.img} alt={buddy.name} className="h-10 w-10 object-contain" />
      </motion.button>
    </div>
  );
}
