import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { BowDivider } from './CuteDoodles';

export function FooterSection({ footer, onReplayLock }) {
  return (
    <footer
      className="border-t px-5 pb-40 pt-12 text-center sm:px-8 md:pb-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl">
        <img
          src="/characters/trio-party.gif"
          alt="Panda, Bear and Cat waving goodbye"
          loading="lazy"
          className="mx-auto mb-3 h-20 w-20 object-contain"
        />
        <BowDivider className="mb-5" />
        <span className="editorial-label mb-3 block text-[10px]" style={{ color: 'var(--brand-primary)' }}>
          Made With Love
        </span>
        {footer?.text && (
          <p className="font-display mb-3 text-2xl italic" style={{ color: 'var(--brand-ink)' }}>
            {footer.text}
          </p>
        )}
        {footer?.author && (
          <p className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            Made with love by {footer.author} ♡
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4 border-t pt-5" style={{ borderColor: 'var(--brand-border)' }}>
          {typeof onReplayLock === 'function' && (
            <button
              type="button"
              onClick={onReplayLock}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 editorial-label text-[10px] transition hover:border-[var(--brand-primary)]"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              Replay Lock Screen
            </button>
          )}
          <Link
            to="/admin"
            className="editorial-label text-[10px] opacity-65 underline underline-offset-4 transition hover:opacity-100"
            style={{ color: 'var(--brand-muted)' }}
          >
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
