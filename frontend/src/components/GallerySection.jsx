import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X, CalendarDays } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';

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
    <section aria-labelledby="gallery-heading" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <div className="mb-10 text-center">
        <p
          className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: 'var(--brand-primary)' }}
        >
          Captured Moments
        </p>
        <h2 id="gallery-heading" className="font-display text-3xl font-semibold sm:text-5xl">
          Photo Memories
        </h2>
      </div>

      {photos.length === 0 ? (
        <div
          className="mx-auto max-w-xl rounded-3xl border border-dashed p-12 text-center"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <div
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
          >
            <Camera className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="font-display mb-2 text-2xl font-medium">Memories Gallery Ready</h3>
          <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-muted)' }}>
            No photos have been added yet. Favorite snapshots uploaded from the admin panel will
            appear here as an interactive keepsake gallery.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <motion.article
              key={photo.id}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
              className="group overflow-hidden rounded-3xl border shadow-xs transition-shadow hover:shadow-md"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View photo: ${photo.title}`}
                className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/5">
                  <img
                    src={resolveMediaUrl(photo.imageUrl)}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  {photo.photoDate && (
                    <div
                      className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{photo.photoDate}</span>
                    </div>
                  )}
                  <h3 className="font-display text-xl font-semibold">{photo.title}</h3>
                  {photo.description && (
                    <p
                      className="mt-1.5 line-clamp-2 text-sm leading-relaxed"
                      style={{ color: 'var(--brand-muted)' }}
                    >
                      {photo.description}
                    </p>
                  )}
                </div>
              </button>
            </motion.article>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIndex(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.94 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close photo preview"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative flex max-h-[65vh] items-center justify-center bg-black/90">
                <img
                  src={resolveMediaUrl(activePhoto.imageUrl)}
                  alt={activePhoto.title}
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length)
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex((prev) => (prev + 1) % photos.length)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold">{activePhoto.title}</h3>
                  <span
                    className="font-mono-num text-xs font-medium"
                    style={{ color: 'var(--brand-muted)' }}
                  >
                    {selectedIndex + 1} / {photos.length}
                  </span>
                </div>
                {activePhoto.photoDate && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--brand-primary)' }}>
                    {activePhoto.photoDate}
                  </p>
                )}
                {activePhoto.description && (
                  <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--brand-muted)' }}>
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
