import { useEffect, useRef, useState } from 'react';
import { Sparkles, Ticket, RotateCcw } from 'lucide-react';

export function ScratchCardSection({ scratchCard, onRevealed }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width));
    const height = Math.max(170, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#e5c17a');
    grad.addColorStop(0.5, '#f2d99b');
    grad.addColorStop(1, '#d9ad5b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal shimmer lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    for (let x = -height; x < width + height; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    ctx.fillStyle = '#5c4314';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (width < 340) {
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SCRATCH HERE', width / 2, height / 2 - 10, width - 24);
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('WITH FINGER OR MOUSE', width / 2, height / 2 + 12, width - 24);
    } else {
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SCRATCH HERE WITH FINGER OR MOUSE', width / 2, height / 2, width - 28);
    }
  };

  useEffect(() => {
    if (!revealed) {
      paintFoil();
    }
    const onResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [revealed]);

  const checkRevealProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 32; // sample pixels quickly
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      total += 1;
      if (data[i] < 128) cleared += 1;
    }
    if (total > 0 && cleared / total >= 0.42) {
      setRevealed(true);
      onRevealed?.();
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 8 === 0) {
      checkRevealProgress();
    }
  };

  const handleReset = () => {
    strokeCountRef.current = 0;
    setRevealed(false);
  };

  return (
    <section aria-labelledby="scratch-heading" className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <div
        className="rounded-3xl border p-6 text-center shadow-sm sm:p-10"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div
          className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
        >
          <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Gift Pass</span>
        </div>

        <h2 id="scratch-heading" className="font-display mb-2 text-3xl font-semibold sm:text-4xl">
          {scratchCard?.title || 'A Special Birthday Treat'}
        </h2>
        <p className="mb-6 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
          {scratchCard?.subtitle || 'Scratch below with your finger or mouse to reveal your gift pass'}
        </p>

        <div
          ref={containerRef}
          className="relative mx-auto flex min-h-[185px] max-w-md items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6"
          style={{
            backgroundColor: 'var(--brand-bg)',
            borderColor: 'var(--brand-primary)',
          }}
        >
          <div className="space-y-2">
            <Sparkles className="mx-auto h-7 w-7" style={{ color: 'var(--brand-primary)' }} />
            <p className="font-display text-xl font-semibold sm:text-2xl">
              {scratchCard?.reward || '1 Free Coffee & Dessert Date!'}
            </p>
            <p className="text-xs font-medium" style={{ color: 'var(--brand-muted)' }}>
              Screenshot or show this pass to redeem anytime!
            </p>
          </div>

          {!revealed && (
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                isDrawingRef.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                checkRevealProgress();
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
              }}
              className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
              style={{ touchAction: 'none' }}
            />
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                onRevealed?.();
              }}
              className="min-h-10 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
            >
              Tap to Reveal Directly
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Scratch Again
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
