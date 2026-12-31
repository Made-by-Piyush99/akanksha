import { Heart, Sparkles } from 'lucide-react';

/**
 * Translucent masking tape strip pinned gently across Polaroid corners & cards.
 */
export function WashiTape({
  color = 'rose',
  className = '',
  rotate = -4,
}) {
  const palette = {
    rose: {
      bg: 'rgba(232, 168, 180, 0.58)',
      stripe: 'rgba(255, 255, 255, 0.42)',
    },
    gold: {
      bg: 'rgba(232, 204, 146, 0.58)',
      stripe: 'rgba(255, 255, 255, 0.45)',
    },
    sage: {
      bg: 'rgba(176, 204, 190, 0.55)',
      stripe: 'rgba(255, 255, 255, 0.42)',
    },
  }[color] || {
    bg: 'rgba(232, 168, 180, 0.58)',
    stripe: 'rgba(255, 255, 255, 0.42)',
  };

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-5 w-20 select-none shadow-[0_1px_2px_rgba(43,31,28,0.08)] sm:h-6 sm:w-24 ${className}`}
      style={{
        backgroundColor: palette.bg,
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 6px, ${palette.stripe} 6px, ${palette.stripe} 10px)`,
        transform: `rotate(${rotate}deg)`,
        clipPath: 'polygon(3% 0%, 97% 2%, 100% 100%, 0% 96%)',
      }}
    />
  );
}

/**
 * Scalloped heart wax seal for sealed letter envelopes and closing surprise card.
 */
export function WaxSeal({ size = 48, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center drop-shadow-sm ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} fill="none">
        <path
          d="M32 4 C36 4 38 8 42 7 C46 6 48 11 52 13 C56 15 55 20 58 24 C61 28 58 32 59 36 C60 40 55 43 54 47 C53 51 48 51 45 55 C42 59 37 57 32 59 C27 61 23 57 19 56 C15 55 13 50 10 47 C7 44 8 39 6 35 C4 31 8 27 8 23 C8 19 12 16 14 12 C16 8 21 9 25 6 C28 4 30 4 32 4 Z"
          fill="var(--brand-primary)"
        />
        <circle cx="32" cy="32" r="20" stroke="#fff7f4" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="2 2.5" />
        <path
          d="M32 41.5 C32 41.5 21 34.8 21 27.6 C21 23.8 24 21 27.3 21 C29.6 21 31.2 22.3 32 23.8 C32.8 22.3 34.4 21 36.7 21 C40 21 43 23.8 43 27.6 C43 34.8 32 41.5 32 41.5 Z"
          fill="#fff7f4"
        />
      </svg>
    </span>
  );
}

/**
 * Cute rounded pill stamp badge with tiny heart or sparkle icon.
 */
export function StickerBadge({ children, icon = 'heart', className = '' }) {
  const Icon = icon === 'sparkle' ? Sparkles : Heart;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] shadow-[0_2px_8px_rgba(178,58,82,0.08)] ${className}`}
      style={{
        backgroundColor: 'var(--brand-surface)',
        borderColor: 'var(--brand-border-accent, var(--brand-border))',
        color: 'var(--brand-primary)',
      }}
    >
      <Icon className={`h-3 w-3 shrink-0 ${icon === 'heart' ? 'fill-current' : ''}`} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

/**
 * Delicate hand-drawn ribbon bow divider between chapter header & content.
 */
export function BowDivider({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex max-w-[180px] items-center justify-center gap-2.5 ${className}`}
    >
      <span className="h-px flex-1" style={{ backgroundColor: 'var(--brand-border)' }} />
      <svg width="34" height="18" viewBox="0 0 34 18" fill="none">
        <path
          d="M17 9 C13 4, 5 1.5, 4 6.5 C3 11, 12 12, 17 9 Z"
          stroke="var(--brand-primary)"
          strokeWidth="1.4"
          fill="var(--brand-soft)"
        />
        <path
          d="M17 9 C21 4, 29 1.5, 30 6.5 C31 11, 22 12, 17 9 Z"
          stroke="var(--brand-primary)"
          strokeWidth="1.4"
          fill="var(--brand-soft)"
        />
        <path
          d="M15.5 10.5 L12.5 16.5 M18.5 10.5 L21.5 16.5"
          stroke="var(--brand-primary)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="17" cy="9" r="2.2" fill="var(--brand-primary)" />
      </svg>
      <span className="h-px flex-1" style={{ backgroundColor: 'var(--brand-border)' }} />
    </div>
  );
}
