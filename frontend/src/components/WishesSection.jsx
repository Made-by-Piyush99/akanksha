import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Send } from 'lucide-react';
import { api } from '../lib/api';
import { StickerBadge } from './CuteDoodles';

export function WishesSection({ wishes = [], personName, onWishAdded }) {
  const shouldReduceMotion = useReducedMotion();
  const [authorName, setAuthorName] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);
    try {
      const res = await api.submitPublicWish({
        authorName: authorName.trim(),
        relation: relation.trim(),
        message: message.trim(),
      });
      setAuthorName('');
      setRelation('');
      setMessage('');

      if (res.requiresApproval) {
        setStatusMsg({
          type: 'info',
          text: 'Thank you — your sweet note has been sent for approval ♡',
        });
      } else {
        setStatusMsg({
          type: 'success',
          text: 'Your note is now pinned in the guestbook ♡',
        });
        onWishAdded?.(res.wish);
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.message || 'Could not submit your wish.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="wishes"
      aria-labelledby="wishes-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-22">
        <div
          className="mb-10 flex flex-wrap items-end justify-between gap-3 border-b pb-5"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <div>
            <StickerBadge icon="heart" className="mb-3">
              09 / Guestbook
            </StickerBadge>
            <h2 id="wishes-heading" className="font-display text-4xl font-medium sm:text-6xl">
              Wishes for <span className="italic font-normal">{personName}</span>
            </h2>
          </div>
          <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            {String(wishes.length).padStart(2, '0')} Signed Notes
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Wishes Note Cards */}
          <div className="space-y-4 lg:col-span-7">
            {wishes.length === 0 ? (
              <div className="keepsake-card rounded-3xl p-10 text-center">
                <Heart className="mx-auto mb-2 h-6 w-6 opacity-50" style={{ color: 'var(--brand-primary)' }} />
                <p className="text-sm italic" style={{ color: 'var(--brand-muted)' }}>
                  No notes signed yet — write the first birthday wish for {personName}.
                </p>
              </div>
            ) : (
              wishes.map((w, idx) => (
                <motion.article
                  key={w.id}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.2) }}
                  className="keepsake-card rounded-3xl p-6 sm:p-7"
                >
                  <p className="font-display mb-4 whitespace-pre-line text-xl italic leading-relaxed sm:text-2xl" style={{ color: 'var(--brand-ink)' }}>
                    &ldquo;{w.message}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                      ♡ {w.authorName}
                    </span>
                    {w.relation && (
                      <span
                        className="rounded-full border px-2.5 py-0.5 editorial-label text-[9px]"
                        style={{
                          borderColor: 'var(--brand-border)',
                          color: 'var(--brand-muted)',
                        }}
                      >
                        {w.relation}
                      </span>
                    )}
                  </div>
                </motion.article>
              ))
            )}
          </div>

          {/* Cute Rounded Guestbook Form */}
          <form
            onSubmit={handleSubmit}
            className="keepsake-card h-fit space-y-4 rounded-3xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
                Leave A Sweet Note
              </span>
              <h3 className="font-display mt-1 text-2xl font-medium italic">
                Sign the Guestbook
              </h3>
            </div>

            {statusMsg && (
              <div
                role="status"
                className="rounded-2xl border px-4 py-3 text-xs font-medium"
                style={{
                  borderColor: statusMsg.type === 'error' ? '#b23a52' : 'var(--brand-border-accent, var(--brand-border))',
                  backgroundColor: 'var(--brand-soft)',
                  color: 'var(--brand-ink)',
                }}
              >
                {statusMsg.text}
              </div>
            )}

            <div>
              <label htmlFor="wish-author" className="editorial-label mb-1.5 block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                Your Name *
              </label>
              <input
                id="wish-author"
                type="text"
                required
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Kabir"
                className="min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-base focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 sm:text-sm"
                style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
              />
            </div>

            <div>
              <label htmlFor="wish-relation" className="editorial-label mb-1.5 block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                Relation (Optional)
              </label>
              <input
                id="wish-relation"
                type="text"
                maxLength={50}
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="e.g. Best Friend, Cousin"
                className="min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-base focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 sm:text-sm"
                style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
              />
            </div>

            <div>
              <label htmlFor="wish-message" className="editorial-label mb-1.5 block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                Your Wish *
              </label>
              <textarea
                id="wish-message"
                rows={3}
                required
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Write a birthday note for ${personName}...`}
                className="w-full rounded-xl border px-3.5 py-2.5 text-base focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 sm:text-sm"
                style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 editorial-label text-[10px] shadow-[0_10px_24px_-10px_rgba(178,58,82,0.5)] transition hover:opacity-92 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: 'var(--brand-on-primary)',
              }}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {submitting ? 'Sending...' : 'Publish Note ♡'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
