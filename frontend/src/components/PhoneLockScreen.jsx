import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Delete, Heart, Lightbulb, Lock, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'hint', '0', 'del'];

function formatLiveTime(now) {
  return now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatLiveDate(now) {
  return now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

/**
 * Full-screen mobile-first Phone Lock Screen combining:
 * 1) Fake incoming notification banner ("1 New Birthday Message for Akanksha")
 * 2) Secret 4-digit passcode keypad with filling heart dots, hint & Panda/Cat reactions
 * 3) Hold-to-Unlock Heart / Fingerprint Scanner (0% -> 100%)
 */
export function PhoneLockScreen({
  personName = 'Akanksha',
  coverImageUrl,
  lock,
  onUnlocked,
}) {
  const shouldReduceMotion = useReducedMotion();
  const lockEnabled = lock?.enabled !== false && lock?.hasPin !== false;
  const [stage, setStage] = useState(lockEnabled ? 'pin' : 'hold');
  const [now, setNow] = useState(() => new Date());
  const [bannerPulse, setBannerPulse] = useState(false);

  // PIN state
  const [pin, setPin] = useState('');
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [pinError, setPinError] = useState('');

  // Hold-to-Unlock state
  const [holdPct, setHoldPct] = useState(0);
  const holdTimerRef = useRef(null);
  const isHoldingRef = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, []);

  const submitPin = async (code) => {
    setChecking(true);
    setPinError('');
    try {
      await api.unlockPasscode(code);
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([25, 30, 35]);
      setStage('hold');
    } catch (err) {
      setWrongCount((c) => c + 1);
      setShaking(true);
      setPinError(err?.message || 'Oops! Galat passcode — hint check karo.');
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([45, 30, 45]);
      setTimeout(() => {
        setShaking(false);
        setPin('');
      }, 460);
    } finally {
      setChecking(false);
    }
  };

  const handleDigit = (digit) => {
    if (checking || stage !== 'pin') return;
    if (digit === 'del') {
      setPin((prev) => prev.slice(0, -1));
      setPinError('');
      return;
    }
    if (digit === 'hint') {
      setShowHint((prev) => !prev);
      return;
    }
    if (pin.length >= 4) return;
    const next = `${pin}${digit}`;
    setPin(next);
    setPinError('');
    if (next.length === 4) {
      submitPin(next);
    }
  };

  // Keyboard support for PIN digits
  useEffect(() => {
    if (stage !== 'pin') return undefined;
    const onKey = (e) => {
      if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
      else if (e.key === 'Backspace') handleDigit('del');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, pin, checking]);

  const startHold = () => {
    if (stage !== 'hold' || isHoldingRef.current) return;
    isHoldingRef.current = true;
    const startAt = Date.now();
    const duration = shouldReduceMotion ? 300 : 1200;

    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    holdTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setHoldPct(pct);
      if (pct >= 100) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        isHoldingRef.current = false;
        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([30, 20, 60]);
        setStage('done');
        setTimeout(() => onUnlocked?.(), 420);
      }
    }, 24);
  };

  const stopHold = () => {
    if (holdPct >= 100) return;
    isHoldingRef.current = false;
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldPct(0);
  };

  const buddyImg =
    stage === 'done'
      ? '/characters/trio-party.gif'
      : stage === 'hold'
      ? '/characters/panda-happy.gif'
      : wrongCount > 0 && (shaking || pinError)
      ? '/characters/cat-pout.gif'
      : '/characters/panda-wave.gif';

  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (holdPct / 100) * ringCirc;

  return (
    <motion.section
      aria-label="Birthday lock screen"
      data-no-hearts="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.04 }}
      transition={{ duration: 0.45 }}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-hidden px-4 pb-4 pt-3 sm:pb-6 sm:pt-5"
      style={{ backgroundColor: '#fdebf0', color: '#342322' }}
    >
      {/* Blurred Portrait Wallpaper */}
      {coverImageUrl && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={coverImageUrl}
            alt=""
            className="h-full w-full scale-110 object-cover object-top opacity-35 blur-2xl"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,247,244,0.78) 0%, rgba(253,226,234,0.72) 55%, rgba(255,247,244,0.9) 100%)',
            }}
          />
        </div>
      )}

      {/* Top Phone Clock + Fake Incoming Notification Banner */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-3">
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c44569] shadow-sm backdrop-blur-md">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{stage === 'pin' ? 'Locked · Secret Diary' : stage === 'hold' ? 'Almost Open!' : 'Unlocked!'}</span>
          </div>
          <p className="font-kawaii mt-1 text-3xl font-semibold tracking-tight text-[#342322] sm:text-5xl">
            {formatLiveTime(now)}
          </p>
          <p className="text-xs font-medium text-[#755b59]">{formatLiveDate(now)}</p>
        </div>

        {/* Fake Phone Notification Banner */}
        <motion.button
          type="button"
          initial={{ y: shouldReduceMotion ? 0 : -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1, scale: bannerPulse ? 0.97 : 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.15 }}
          onClick={() => {
            setBannerPulse(true);
            setShowHint(true);
            setTimeout(() => setBannerPulse(false), 200);
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-white/80 bg-white/82 p-2.5 text-left shadow-[0_8px_22px_rgba(196,69,105,0.16)] backdrop-blur-md transition hover:bg-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fde2ea]">
            <img src="/characters/cat-purr.gif" alt="" className="h-9 w-9 object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-kawaii text-xs font-semibold text-[#c44569]">
                📩 1 New Birthday Message
              </span>
              <span className="text-[10px] font-medium text-[#755b59]">now</span>
            </div>
            <p className="truncate text-[11px] text-[#5e4745]">
              For {personName} ♡ — Tap for secret hint
            </p>
          </div>
        </motion.button>
      </div>

      {/* Center Interactive Stage */}
      <div className="relative z-10 my-1.5 flex w-full max-w-[330px] flex-col items-center sm:my-3">
        <AnimatePresence mode="wait">
          {stage === 'pin' && (
            <motion.div
              key="stage-pin"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="flex w-full flex-col items-center"
            >
              {/* Waving Panda / Pouting Cat Buddy */}
              <motion.img
                key={buddyImg}
                src={buddyImg}
                alt={pinError ? 'Pouting cute cat' : 'Waving cute panda'}
                animate={shaking ? { x: [-8, 8, -6, 6, 0] } : { y: [0, -3, 0] }}
                transition={shaking ? { duration: 0.4 } : { duration: 2.2, repeat: Infinity }}
                className="mb-1 h-16 w-16 object-contain sm:h-24 sm:w-24"
              />

              <p className="font-kawaii mb-2 text-center text-sm font-medium text-[#342322]">
                {pinError ? (
                  <span className="text-[#c44569]">{pinError}</span>
                ) : (
                  `Enter passcode to unwrap ${personName}'s gift`
                )}
              </p>

              {/* 4 Heart Passcode Dots */}
              <div
                aria-label={`${pin.length} of 4 digits entered`}
                className={`mb-3 flex items-center gap-3.5 ${shaking ? 'animate-cute-shake' : ''}`}
              >
                {[0, 1, 2, 3].map((i) => {
                  const filled = i < pin.length;
                  return (
                    <motion.span
                      key={i}
                      animate={{ scale: filled ? 1.2 : 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/90 bg-white/60 shadow-sm"
                    >
                      <Heart
                        className={`h-4 w-4 transition-colors ${
                          filled ? 'fill-[#c44569] text-[#c44569]' : 'text-[#c44569]/40'
                        }`}
                        aria-hidden="true"
                      />
                    </motion.span>
                  );
                })}
              </div>

              {/* Optional Hint Bubble */}
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mb-2.5 w-full rounded-xl border border-[#f0c7d3] bg-[#fffdfc]/95 px-3 py-1.5 text-center text-[11px] font-medium text-[#754051]"
                  >
                    💡 Hint: {lock?.hint || 'Akanksha ki birthday date (DDMM — e.g. 0701)'}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Cute Chunky Keypad */}
              <div className="grid w-full max-w-[264px] grid-cols-3 gap-2 sm:max-w-[276px] sm:gap-2.5">
                {KEYPAD.map((key) => {
                  if (key === 'hint') {
                    return (
                      <button
                        key="hint"
                        type="button"
                        onClick={() => handleDigit('hint')}
                        aria-label="Toggle passcode hint"
                        className="flex h-11 cursor-pointer flex-col items-center justify-center rounded-2xl border border-white/90 bg-[#fdf0c9]/90 text-[#6e5213] shadow-[0_3px_0_rgba(168,125,30,0.18)] transition active:translate-y-0.5 sm:h-13"
                      >
                        <Lightbulb className="h-4 w-4" aria-hidden="true" />
                        <span className="mt-0.5 text-[9px] font-semibold uppercase">Hint</span>
                      </button>
                    );
                  }
                  if (key === 'del') {
                    return (
                      <button
                        key="del"
                        type="button"
                        onClick={() => handleDigit('del')}
                        aria-label="Backspace digit"
                        className="flex h-11 cursor-pointer items-center justify-center rounded-2xl border border-white/90 bg-white/75 text-[#755b59] shadow-[0_3px_0_rgba(196,69,105,0.12)] transition active:translate-y-0.5 sm:h-13"
                      >
                        <Delete className="h-5 w-5" aria-hidden="true" />
                      </button>
                    );
                  }
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={checking}
                      onClick={() => handleDigit(key)}
                      className="font-kawaii flex h-11 cursor-pointer items-center justify-center rounded-2xl border border-white/95 bg-white/88 text-lg font-semibold text-[#342322] shadow-[0_3px_0_rgba(196,69,105,0.16)] backdrop-blur-sm transition hover:bg-white active:translate-y-0.5 disabled:opacity-60 sm:h-13 sm:text-xl"
                    >
                      {key}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {(stage === 'hold' || stage === 'done') && (
            <motion.div
              key="stage-hold"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center rounded-[32px] border border-white/90 bg-white/86 px-7 py-8 text-center shadow-[0_18px_40px_rgba(196,69,105,0.2)] backdrop-blur-md"
            >
              <img
                src={buddyImg}
                alt={stage === 'done' ? 'Happy panda bear cat trio' : 'Happy jumping panda'}
                className="mb-2 h-24 w-24 object-contain"
              />
              <h2 className="font-kawaii text-2xl font-semibold text-[#342322]">
                {stage === 'done' ? 'Surprise Unlocked!' : 'Passcode Matched!'}
              </h2>
              <p className="mb-5 mt-1 max-w-[230px] text-xs leading-relaxed text-[#755b59]">
                {stage === 'done'
                  ? 'Opening your birthday scrapbook right now...'
                  : 'Ribbon kholne ke liye neeche heart ko press & hold karo (0% → 100%).'}
              </p>

              {/* Radial Heart Scanner Button */}
              <button
                type="button"
                aria-label="Press and hold to unlock birthday surprise"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  startHold();
                }}
                onPointerUp={stopHold}
                onPointerCancel={stopHold}
                onPointerLeave={stopHold}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    startHold();
                  }
                }}
                onKeyUp={stopHold}
                className="relative flex h-28 w-28 cursor-pointer select-none items-center justify-center rounded-full bg-[#fff5f8] shadow-[inset_0_2px_10px_rgba(196,69,105,0.12)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c44569]/40"
                style={{ touchAction: 'none' }}
              >
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                  <circle cx="56" cy="56" r={ringRadius} fill="none" stroke="#f5d2dd" strokeWidth="7" />
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#c44569"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                  />
                </svg>

                <motion.div
                  animate={holdPct > 0 ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={{ duration: 0.45, repeat: holdPct > 0 && holdPct < 100 ? Infinity : 0 }}
                  className="flex flex-col items-center"
                >
                  {stage === 'done' ? (
                    <Sparkles className="h-9 w-9 text-[#c44569]" aria-hidden="true" />
                  ) : (
                    <Heart
                      className={`h-9 w-9 transition-colors ${
                        holdPct > 0 ? 'fill-[#c44569] text-[#c44569]' : 'fill-[#f4a2b8] text-[#c44569]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-mono-num mt-1 text-[11px] font-semibold text-[#c44569]">
                    {holdPct}%
                  </span>
                </motion.div>
              </button>

              <p className="mt-4 editorial-label text-[10px] text-[#755b59]">
                {holdPct > 0 && holdPct < 100 ? 'Keep holding...' : 'Hold Heart Scanner'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom tiny trio footer */}
      <div className="relative z-10 flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 text-[10px] font-medium text-[#755b59] shadow-sm backdrop-blur-md">
        <span>🐼</span>
        <span>🐻</span>
        <span>🐱</span>
        <span className="editorial-label text-[9px]">Guarded for {personName}</span>
      </div>
    </motion.section>
  );
}
