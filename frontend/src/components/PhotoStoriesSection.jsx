import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';

const RING_GRADIENTS = [
  'linear-gradient(135deg, #c44569, #f4a2b8, #f6d17a)',
  'linear-gradient(135deg, #f6d17a, #f29ea9, #cbb3eb)',
  'linear-gradient(135deg, #7fb9a4, #c4e6d8, #f4a2b8)',
  'linear-gradient(135deg, #9873b8, #e6b8d2, #fae4b0)',
];

const STORY_STICKERS = [
  '/characters/panda-wave.gif',
  '/characters/cat-purr.gif',
  '/bears/bear-party.gif',
  '/characters/trio-party.gif',
];

/**
 * Instagram-Style Photo Stories highlight rings + full-screen Story Viewer
 * with auto-advancing segmented progress bars, hold-to-pause & heart reaction!
 */
export function PhotoStoriesSection({ photos = [], personName = 'Akanksha' }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(null);
  const [paused, setPaused] = useState(false);
  const [likedIds, setLikedIds] = useState({});
  const [progress, setProgress] = useState(0);

  const isOpen = activeIndex !== null && photos[activeIndex];

  useEffect(() => {
    if (!isOpen || paused) return undefined;
    setProgress(0);
    const startAt = Date.now();
    const duration = 5000;
    const timer = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startAt) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setActiveIndex((prev) => {
          if (prev === null) return null;
          return prev + 1 < photos.length ? prev + 1 : null;
        });
      }
    }, 50);
    return () => clearInterval(timer);
  }, [activeIndex, paused, isOpen, photos.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1 < photos.length ? prev + 1 : null));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, photos.length]);

  if (!photos || photos.length === 0) return null;

  const activePhoto = isOpen ? photos[activeIndex] : null;
  const isLiked = activePhoto ? Boolean(likedIds[activePhoto.id]) : false;

  return (
    <section
      id="stories"
      aria-label="Instagram-style birthday photo stories"
      className="border-b py-6 sm:py-8"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-kawaii text-sm font-semibold sm:text-base" style={{ color: 'var(--brand-ink)' }}>
              {personName}&apos;s Stories
            </span>
            <span
              className="rounded-full px-2 py-0.5 editorial-label text-[9px]"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
            >
              {photos.length} Moments
            </span>
          </div>
          <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-muted)' }}>
            Tap ring to play
          </span>
        </div>

        {/* Horizontal Story Rings */}
        <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2 pt-1 sm:gap-5">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                setPaused(false);
                setProgress(0);
                setActiveIndex(idx);
              }}
              aria-label={`Open story ${idx + 1}: ${photo.title}`}
              className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2"
            >
              <span
                className="flex h-[72px] w-[72px] items-center justify-center rounded-full p-[3px] shadow-sm transition-transform group-hover:scale-105 group-active:scale-95 sm:h-20 sm:w-20"
                style={{ background: RING_GRADIENTS[idx % RING_GRADIENTS.length] }}
              >
                <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white">
                  <img
                    src={resolveMediaUrl(photo.imageUrl)}
                    alt={photo.title}
                    className="h-full w-full object-cover object-top"
                  />
                </span>
              </span>
              <span className="max-w-[74px] truncate text-[11px] font-medium" style={{ color: 'var(--brand-ink)' }}>
                {photo.title.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen IG Story Viewer Modal */}
      <AnimatePresence>
        {isOpen && activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Story: ${activePhoto.title}`}
            data-no-hearts="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#181012]/92 p-0 sm:p-6"
          >
            <motion.div
              key={activePhoto.id}
              initial={{ scale: shouldReduceMotion ? 1 : 0.96, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.22 }}
              onPointerDown={() => setPaused(true)}
              onPointerUp={() => setPaused(false)}
              onPointerCancel={() => setPaused(false)}
              className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-black sm:h-[86dvh] sm:rounded-[30px] sm:shadow-2xl"
            >
              {/* Photo */}
              <img
                src={resolveMediaUrl(activePhoto.imageUrl)}
                alt={activePhoto.title}
                className="h-full w-full object-cover object-top"
              />

              {/* Dark top/bottom scrims for legibility */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/65 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

              {/* Segmented Progress Bars */}
              <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20 flex gap-1">
                {photos.map((p, i) => (
                  <div key={p.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
                    <div
                      className="h-full rounded-full bg-white transition-[width] duration-75"
                      style={{
                        width: i < activeIndex ? '100%' : i === activeIndex ? `${progress}%` : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Header */}
              <div className="absolute inset-x-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+1rem)] z-20 flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2.5">
                  <img
                    src={resolveMediaUrl(activePhoto.imageUrl)}
                    alt=""
                    className="h-8 w-8 rounded-full border border-white/80 object-cover object-top"
                  />
                  <div>
                    <p className="font-kawaii text-xs font-semibold leading-tight">{personName}</p>
                    <p className="text-[10px] text-white/80">
                      {activeIndex + 1}/{photos.length} · {activePhoto.photoDate || 'Birthday Edit'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(null);
                  }}
                  aria-label="Close stories"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Left / Right Invisible Tap Zones */}
              <button
                type="button"
                aria-label="Previous story"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => Math.max(0, prev - 1));
                }}
                className="absolute inset-y-20 left-0 z-10 w-1/3 cursor-pointer"
              />
              <button
                type="button"
                aria-label="Next story"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev + 1 < photos.length ? prev + 1 : null));
                }}
                className="absolute inset-y-20 right-0 z-10 w-2/3 cursor-pointer"
              />

              {/* Subtle desktop side arrows */}
              {activeIndex > 0 && (
                <ChevronLeft className="pointer-events-none absolute left-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 text-white/75 sm:block" />
              )}
              {activeIndex + 1 < photos.length && (
                <ChevronRight className="pointer-events-none absolute right-2 top-1/2 hidden h-7 w-7 -translate-y-1/2 text-white/75 sm:block" />
              )}

              {/* Bottom Caption + Sticker + Heart Reaction */}
              <div className="absolute inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex items-end justify-between gap-3 text-white">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/18 px-2.5 py-1 backdrop-blur-md">
                    <img
                      src={STORY_STICKERS[activeIndex % STORY_STICKERS.length]}
                      alt=""
                      className="h-6 w-6 object-contain"
                    />
                    <span className="font-kawaii text-xs font-medium">{activePhoto.title}</span>
                  </div>
                  {activePhoto.description && (
                    <p className="text-xs leading-relaxed text-white/92">{activePhoto.description}</p>
                  )}
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLikedIds((prev) => ({ ...prev, [activePhoto.id]: !prev[activePhoto.id] }));
                  }}
                  aria-label={isLiked ? 'Unlike story' : 'Like story'}
                  aria-pressed={isLiked}
                  className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur-md"
                >
                  <Heart
                    className={`h-6 w-6 transition-colors ${
                      isLiked ? 'fill-[#ff6b8b] text-[#ff6b8b]' : 'text-white'
                    }`}
                  />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
