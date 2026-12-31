import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { StickerBadge, WaxSeal } from './CuteDoodles';

const THEME_BG = {
  rose: { card: '#fde8ee', flap: '#f8ced9', border: '#efb9c8' },
  lavender: { card: '#f1eafb', flap: '#e2d5f6', border: '#d1beee' },
  butter: { card: '#fef5d9', flap: '#fae7ad', border: '#eed17e' },
  mint: { card: '#e3f5ec', flap: '#caeadd', border: '#a8dac2' },
};

const CHAR_MAP = {
  'panda-wave': '/characters/panda-wave.gif',
  'panda-happy': '/characters/panda-happy.gif',
  'cat-purr': '/characters/cat-purr.gif',
  'cat-pout': '/characters/cat-pout.gif',
  'trio-party': '/characters/trio-party.gif',
  'bear-letter': '/bears/bear-letter.gif',
};

const FALLBACK_ENVELOPES = [
  {
    id: 'sad',
    label: "When you're sad",
    theme: 'lavender',
    character: 'cat-purr',
    title: 'Take a Deep Breath, Sunshine',
    message:
      'Agar kabhi mood off ho, bas yaad rakhna tumhari smile sabse pyaari hai. Ek warm cup piyo aur mujhe text kar dena ♡',
  },
  {
    id: 'miss',
    label: 'When you miss me',
    theme: 'rose',
    character: 'panda-wave',
    title: 'One Giant Panda Hug',
    message: 'Aankhein band karo aur ek cozy panda hug feel karo — hamari baatein hamesha ek message door hain!',
  },
  {
    id: 'smile',
    label: 'When you need a smile',
    theme: 'butter',
    character: 'trio-party',
    title: 'Emergency Cute Alert!',
    message: 'Reminder: Panda, Bear aur Cat teeno tumhare sabse bade fans hain. Chalo ab ek sweet smile do!',
  },
  {
    id: 'night',
    label: 'On your birthday night',
    theme: 'mint',
    character: 'panda-happy',
    title: 'Before You Sleep Tonight',
    message: 'Aaj ki raat ek sweet wish maangna — aane wala har din tumhare liye dher saari khushiyan laaye ♡',
  },
];

/**
 * 4 Cute "Open When..." Mini Envelopes in a compact 2x2 mobile / 4x1 desktop grid.
 */
export function OpenWhenSection({ openWhen }) {
  const shouldReduceMotion = useReducedMotion();
  const envelopes = Array.isArray(openWhen) && openWhen.length > 0 ? openWhen : FALLBACK_ENVELOPES;
  const [activeEnv, setActiveEnv] = useState(null);

  return (
    <section
      aria-labelledby="open-when-heading"
      className="border-b py-12 sm:py-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mb-8 text-center">
          <StickerBadge icon="heart" className="mb-2.5">
            Open When...
          </StickerBadge>
          <h2 id="open-when-heading" className="font-kawaii text-3xl font-semibold sm:text-4xl">
            4 Little Envelopes For You
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
            Whenever you need a boost, tap the matching cute envelope ♡
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
          {envelopes.map((env) => {
            const pal = THEME_BG[env.theme] || THEME_BG.rose;
            const img = CHAR_MAP[env.character] || '/characters/panda-wave.gif';

            return (
              <motion.button
                key={env.id}
                type="button"
                onClick={() => setActiveEnv(env)}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                className="group relative flex cursor-pointer flex-col items-center overflow-hidden rounded-[24px] border-2 px-3 pb-5 pt-7 text-center shadow-[0_6px_18px_-10px_rgba(52,35,34,0.2)] transition focus-visible:outline-none focus-visible:ring-2"
                style={{ backgroundColor: pal.card, borderColor: pal.border }}
              >
                {/* Envelope triangular flap */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 65"
                  className="pointer-events-none absolute inset-x-0 top-0 w-full"
                  preserveAspectRatio="none"
                >
                  <path d="M0,0 L100,56 L200,0 Z" fill={pal.flap} stroke={pal.border} strokeWidth="2" />
                </svg>

                <div className="relative z-10 mb-1.5 mt-2">
                  <WaxSeal size={34} />
                </div>

                <img src={img} alt="" loading="lazy" className="relative z-10 mb-2 h-14 w-14 object-contain" />

                <span className="font-kawaii relative z-10 text-xs font-semibold leading-snug text-[#342322] sm:text-sm">
                  {env.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Opened Envelope Popup */}
      <AnimatePresence>
        {activeEnv && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeEnv.label}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveEnv(null)}
              className="fixed inset-0 bg-[#231618]/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="relative z-10 w-full max-w-md rounded-[30px] border-2 bg-[#fffdfc] p-6 text-center shadow-2xl sm:p-8"
              style={{ borderColor: (THEME_BG[activeEnv.theme] || THEME_BG.rose).border }}
            >
              <button
                type="button"
                onClick={() => setActiveEnv(null)}
                aria-label="Close envelope"
                className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#755b59]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="editorial-label mb-2 block text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                {activeEnv.label}
              </span>
              <img
                src={CHAR_MAP[activeEnv.character] || '/characters/panda-wave.gif'}
                alt=""
                className="mx-auto mb-2 h-24 w-24 object-contain"
              />
              <h3 className="font-kawaii mb-3 text-2xl font-semibold text-[#342322]">
                {activeEnv.title}
              </h3>
              <p className="font-display whitespace-pre-line text-xl italic leading-relaxed text-[#4f3a38]">
                {activeEnv.message}
              </p>

              <button
                type="button"
                onClick={() => setActiveEnv(null)}
                className="kawaii-btn mt-6 min-h-10 cursor-pointer rounded-full px-6 py-2 font-kawaii text-xs font-semibold"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                Keep In Heart ♡
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
