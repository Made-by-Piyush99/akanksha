import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, MessageSquareHeart, Send } from 'lucide-react';
import { api } from '../lib/api';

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
          text: 'Thank you! Your wish was sent and will appear after admin approval.',
        });
      } else {
        setStatusMsg({
          type: 'success',
          text: 'Your birthday wish is now live on the wall!',
        });
        onWishAdded?.(res.wish);
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.message || 'Could not submit your wish. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="wishes-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-10 text-center">
        <div
          className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
        >
          <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Birthday Guestbook</span>
        </div>
        <h2 id="wishes-heading" className="font-display text-3xl font-semibold sm:text-5xl">
          Wishes for {personName}
        </h2>
        <p className="mt-2 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
          Warm notes from friends and family — add your own wish below!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* Wishes Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {wishes.length === 0 ? (
            <div
              className="col-span-full rounded-3xl border border-dashed p-10 text-center text-sm"
              style={{
                backgroundColor: 'var(--brand-surface)',
                borderColor: 'var(--brand-border)',
                color: 'var(--brand-muted)',
              }}
            >
              No wishes yet — be the first to leave a birthday note!
            </div>
          ) : (
            wishes.map((w, idx) => (
              <motion.article
                key={w.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
                className="flex flex-col justify-between rounded-3xl border p-5 shadow-xs"
                style={{
                  backgroundColor: 'var(--brand-surface)',
                  borderColor: 'var(--brand-border)',
                }}
              >
                <p className="mb-4 whitespace-pre-line text-sm leading-relaxed" style={{ color: 'var(--brand-ink)' }}>
                  &ldquo;{w.message}&rdquo;
                </p>
                <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--brand-border)' }}>
                  <div>
                    <p className="font-display text-base font-semibold">{w.authorName}</p>
                    {w.relation && (
                      <p className="text-xs" style={{ color: 'var(--brand-muted)' }}>
                        {w.relation}
                      </p>
                    )}
                  </div>
                  <Heart className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                </div>
              </motion.article>
            ))
          )}
        </div>

        {/* Submit Wish Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-3.5 rounded-3xl border p-6 shadow-xs"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
          }}
        >
          <h3 className="font-display text-xl font-semibold">Write a Birthday Wish</h3>

          {statusMsg && (
            <div
              role="status"
              className="rounded-2xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: statusMsg.type === 'error' ? '#fff1f2' : 'var(--brand-soft)',
                borderColor: statusMsg.type === 'error' ? '#fda4af' : 'var(--brand-border)',
                color: statusMsg.type === 'error' ? '#9f1239' : 'var(--brand-ink)',
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <div>
            <label htmlFor="wish-author" className="mb-1 block text-xs font-medium">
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
              className="min-h-11 w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
              }}
            />
          </div>

          <div>
            <label htmlFor="wish-relation" className="mb-1 block text-xs font-medium">
              Relation (Optional)
            </label>
            <input
              id="wish-relation"
              type="text"
              maxLength={50}
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="e.g. Best Friend, Cousin"
              className="min-h-11 w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
              }}
            />
          </div>

          <div>
            <label htmlFor="wish-message" className="mb-1 block text-xs font-medium">
              Your Wish *
            </label>
            <textarea
              id="wish-message"
              rows={3}
              required
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Write something sweet for ${personName}...`}
              className="w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--brand-bg)',
                borderColor: 'var(--brand-border)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-xs transition hover:opacity-95 disabled:opacity-60"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Sending...' : 'Post Wish'}
          </button>
        </form>
      </div>
    </section>
  );
}
