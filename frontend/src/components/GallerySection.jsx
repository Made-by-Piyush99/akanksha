import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { StickerBadge, WashiTape } from './CuteDoodles';

const TAPE_COLORS = ['rose', 'gold', 'sage'];
const TILT_CLASSES = [
  '-rotate-[1.2deg] hover:rotate-0',
  'rotate-[1.4deg] hover:rotate-0',
  '-rotate-[0.9deg] hover:rotate-0',
];

export function GallerySection({ photos = [] }) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(null);

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, photos.length]);

  return (
    <section
      id="archive"
      aria-labelledby="gallery-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-22">
        <div
          className="mb-10 flex flex-wrap items-end justify-between gap-3 border-b pb-5 sm:mb-12"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <div>
            <StickerBadge icon="sparkle" className="mb-3">
              03 / Photo Archive
            </StickerBadge>
            <h2 id="gallery-heading" className="font-display text-4xl font-medium sm:text-6xl">
              Sweet <span className="italic font-normal">Memories</span>
            </h2>
          </div>
          <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            {String(photos.length).padStart(2, '0')} Polaroids · Tap to Enlarge
          </span>
        </div>

        {photos.length === 0 ? (
          <div
            className="keepsake-card rounded-3xl border border-dashed p-12 text-center"
            style={{ borderColor: 'var(--brand-border-accent, var(--brand-border))' }}
          >
            <Camera
              className="mx-auto mb-3 h-7 w-7 opacity-60"
              style={{ color: 'var(--brand-primary)' }}
              aria-hidden="true"
            />
            <h3 className="font-display mb-1 text-2xl font-medium italic">Archive Pending</h3>
            <p className="mx-auto max-w-md text-sm" style={{ color: 'var(--brand-muted)' }}>
              Photos uploaded from the Admin panel will appear here as cute Polaroid prints.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 px-1 sm:grid-cols-2 md:grid-cols-12 md:gap-9 md:px-0">
            {photos.map((photo, index) => {
              let colClass = 'md:col-span-4';
              if (photos.length === 1) {
                colClass = 'sm:col-span-2 md:col-span-6 md:col-start-4';
              } else if (photos.length === 2) {
                colClass = 'md:col-span-6';
              } else if (photos.length === 3) {
                colClass =
                  index === 0 ? 'sm:col-span-2 md:col-span-6' : 'md:col-span-3 md:mt-14';
              } else if (photos.length === 4 || photos.length === 8) {
                colClass = `md:col-span-6 lg:col-span-3 ${
                  index % 2 === 1 ? 'lg:mt-8' : ''
                }`;
              } else if (index % 3 === 1) {
                colClass = 'md:col-span-4 md:mt-6';
              }

              const tapeColor = TAPE_COLORS[index % TAPE_COLORS.length];
              const tiltClass = shouldReduceMotion ? '' : TILT_CLASSES[index % TILT_CLASSES.length];

              return (
                <motion.figure
                  key={photo.id}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.25) }}
                  className={`group mx-auto w-full max-w-[330px] sm:max-w-none ${colClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`View plate ${index + 1}: ${photo.title}`}
                    className={`polaroid-card relative block w-full cursor-pointer rounded-2xl p-2.5 pb-5 text-left transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 sm:p-3 sm:pb-6 ${tiltClass}`}
                  >
                    {/* Washi tape pinned on top center */}
                    <WashiTape
                      color={tapeColor}
                      rotate={index % 2 === 0 ? -3 : 3}
                      className="absolute -top-3 left-1/2 z-10 -translate-x-1/2"
                    />

                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-black/5">
                      <img
                        src={resolveMediaUrl(photo.imageUrl)}
                        alt={photo.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>

                    <figcaption className="mt-3.5 px-1">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-primary)' }}>
                          Plate {String(index + 1).padStart(2, '0')} ♡
                        </span>
                        {photo.photoDate && (
                          <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-muted)' }}>
                            {photo.photoDate}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-medium italic">
                        {photo.title}
                      </h3>
                      {photo.description && (
                        <p
                          className="mt-1 line-clamp-2 text-xs leading-relaxed sm:text-sm"
                          style={{ color: 'var(--brand-muted)' }}
                        >
                          {photo.description}
                        </p>
                      )}
                    </figcaption>
                  </button>
                </motion.figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Cute Rounded Archival Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIndex(null)}
              className="fixed inset-0 bg-[#1a1210]/85 backdrop-blur-sm"
            />

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close photo preview"
                className="absolute right-3 top-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#1a1210]/70 text-[#fffaf6] transition hover:bg-[#1a1210] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative flex max-h-[68dvh] items-center justify-center bg-[#1a1210]">
                <img
                  src={resolveMediaUrl(activePhoto.imageUrl)}
                  alt={activePhoto.title}
                  className="max-h-[68dvh] w-auto max-w-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length)
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#1a1210]/70 text-[#fffaf6] transition hover:bg-[#1a1210]"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex((prev) => (prev + 1) % photos.length)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#1a1210]/70 text-[#fffaf6] transition hover:bg-[#1a1210]"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>

              <div className="border-t p-5 sm:p-6" style={{ borderColor: 'var(--brand-border)' }}>
                <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                  Plate {String(selectedIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  {activePhoto.photoDate ? ` · ${activePhoto.photoDate}` : ''}
                </span>
                <h3 className="font-display mt-1 text-2xl font-medium italic">
                  {activePhoto.title}
                </h3>
                {activePhoto.description && (
                  <p className="mt-1 text-sm" style={{ color: 'var(--brand-muted)' }}>
                    {activePhoto.description}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
