import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Gift, Gamepad2, Heart, Mail, PlayCircle } from 'lucide-react';

/**
 * Thumb-friendly floating pill dock shown only on mobile & small tablets (< md).
 */
export function MobileBottomDock({ sections = {} }) {
  const shouldReduceMotion = useReducedMotion();

  const items = [
    { id: 'top', href: '#top', label: 'Home', Icon: Heart, show: sections.hero !== false },
    { id: 'stories', href: '#stories', label: 'Stories', Icon: PlayCircle, show: sections.gallery !== false },
    { id: 'gifts', href: '#gifts', label: 'Gifts', Icon: Gift, show: true },
    { id: 'play', href: '#play', label: 'Play', Icon: Gamepad2, show: sections.games !== false },
    { id: 'letter', href: '#letter', label: 'Letter', Icon: Mail, show: sections.letter !== false },
    { id: 'card-maker', href: '#card-maker', label: 'Card', Icon: Download, show: true },
  ].filter((item) => item.show);

  const [activeId, setActiveId] = useState(items[0]?.id || 'top');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observed = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (observed.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    observed.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label="Quick mobile chapter navigation"
      className="fixed inset-x-0 bottom-[max(0.7rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2.5 md:hidden"
    >
      <div
        className="flex w-full max-w-[400px] items-center justify-around rounded-full border-2 px-1.5 py-1.5 shadow-[0_10px_28px_rgba(52,35,34,0.14)] backdrop-blur-lg"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-surface) 92%, transparent)',
          borderColor: 'var(--brand-border)',
        }}
      >
        {items.map((item) => {
          const Icon = item.Icon;
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setActiveId(item.id)}
              aria-current={isActive ? 'location' : undefined}
              className="relative flex min-h-[44px] min-w-[44px] flex-1 flex-col items-center justify-center rounded-full px-0.5 py-1 text-[10px] font-medium transition focus-visible:outline-none focus-visible:ring-2"
              style={{
                color: isActive ? 'var(--brand-primary)' : 'var(--brand-muted)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId={shouldReduceMotion ? undefined : 'mobile-dock-active'}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: 'var(--brand-soft)' }}
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`relative z-10 h-4 w-4 ${isActive && item.id === 'top' ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="relative z-10 mt-0.5 leading-none tracking-tight">
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
