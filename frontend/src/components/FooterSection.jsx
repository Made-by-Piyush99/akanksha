import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function FooterSection({ footer }) {
  return (
    <footer
      className="mt-12 border-t px-6 py-12 text-center"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl">
        {footer?.text && (
          <p className="mb-3 text-base" style={{ color: 'var(--brand-ink)' }}>
            {footer.text}
          </p>
        )}
        {footer?.author && (
          <p
            className="inline-flex items-center gap-1.5 text-sm font-medium"
            style={{ color: 'var(--brand-muted)' }}
          >
            <span>Made with</span>
            <Heart
              className="h-4 w-4 fill-current"
              style={{ color: 'var(--brand-primary)' }}
              aria-label="love"
            />
            <span>by {footer.author}</span>
          </p>
        )}
        <div className="mt-6">
          <Link
            to="/admin"
            className="text-xs underline-offset-4 opacity-60 transition hover:opacity-100 hover:underline focus-visible:outline-none focus-visible:ring-2"
            style={{ color: 'var(--brand-muted)' }}
          >
            Admin Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
