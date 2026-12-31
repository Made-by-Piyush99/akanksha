import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';

export function EditorialMasthead({ personName, birthdayDate, sections = {} }) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const links = [
    sections.gallery !== false && { href: '#archive', label: 'Archive' },
    sections.letter !== false && { href: '#letter', label: 'Letter' },
    sections.cake !== false && { href: '#cake', label: 'Wish' },
    sections.games !== false && { href: '#play', label: 'Play' },
    sections.wishes !== false && { href: '#wishes', label: 'Wishes' },
  ].filter(Boolean);

  return (
    <nav
      aria-label="Issue navigation"
      className="sticky top-0 z-30 border-b backdrop-blur-lg"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--brand-bg) 88%, transparent)',
        borderColor: 'var(--brand-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <span className="editorial-label hidden shrink-0 sm:inline" style={{ color: 'var(--brand-muted)' }}>
          Issue 01 · {birthdayDate || 'Special Edition'}
        </span>

        <a
          href="#top"
          className="inline-flex items-center gap-2 font-display text-lg font-medium tracking-[0.22em] uppercase sm:text-xl"
          style={{ color: 'var(--brand-ink)' }}
        >
          <Heart className="h-3.5 w-3.5 fill-current" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
          <span>{personName}</span>
        </a>

        <div className="hidden items-center gap-1.5 md:flex">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 editorial-label text-[10px] opacity-70 transition hover:bg-[var(--brand-soft)] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
              style={{ color: 'var(--brand-ink)' }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <span
          className="rounded-full border px-2.5 py-1 editorial-label text-[9px] shrink-0 sm:hidden"
          style={{
            borderColor: 'var(--brand-border-accent, var(--brand-border))',
            backgroundColor: 'var(--brand-surface)',
            color: 'var(--brand-primary)',
          }}
        >
          Ed. 01 ♡
        </span>
      </div>

      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="h-[2.5px] origin-left rounded-r-full"
          style={{
            scaleX,
            backgroundColor: 'var(--brand-primary)',
          }}
        />
      )}
    </nav>
  );
}
