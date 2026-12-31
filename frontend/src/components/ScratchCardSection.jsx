import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { StickerBadge, WashiTape } from './CuteDoodles';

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
    const width = Math.max(230, Math.floor(rect.width));
    const height = Math.max(175, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#d6b06f');
    grad.addColorStop(0.5, '#f0d8a8');
    grad.addColorStop(1, '#c99a4d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    for (let x = -height; x < width + height; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    ctx.fillStyle = '#473314';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (width < 340) {
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('SCRATCH FOIL ♡', width / 2, height / 2 - 10, width - 24);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText('TO REVEAL PASS', width / 2, height / 2 + 12, width - 24);
    } else {
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('SCRATCH WITH FINGER OR MOUSE ♡', width / 2, height / 2, width - 28);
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
    const step = 32;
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

  return (
    <section
      aria-labelledby="scratch-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl px-5 py-14 text-center sm:px-8 sm:py-22">
        <StickerBadge icon="sparkle" className="mb-3">
          08 / Keepsake Voucher
        </StickerBadge>
        <h2 id="scratch-heading" className="font-display mb-2 text-4xl font-medium sm:text-5xl">
          {scratchCard?.title || 'A Special Birthday Treat'}
        </h2>
        <p className="mb-8 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
          {scratchCard?.subtitle || 'Rub the gold foil to uncover your cute birthday voucher.'}
        </p>

        <div className="keepsake-card relative mx-auto max-w-lg rounded-3xl p-2.5">
          <WashiTape
            color="gold"
            rotate={-3}
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2"
          />
          <div
            ref={containerRef}
            data-no-hearts="true"
            className="relative flex min-h-[190px] w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed p-6"
            style={{
              backgroundColor: 'var(--brand-bg)',
              borderColor: 'var(--brand-primary)',
            }}
          >
            <div className="space-y-2">
              <Sparkles className="mx-auto h-5 w-5" style={{ color: 'var(--brand-primary)' }} />
              <p className="font-display text-2xl font-medium italic sm:text-3xl">
                {scratchCard?.reward || '1 Free Coffee & Dessert Date!'}
              </p>
              <span className="editorial-label block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
                Valid Anytime · Screenshot To Redeem ♡
              </span>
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
        </div>

        <div className="mt-6">
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                onRevealed?.();
              }}
              className="min-h-10 cursor-pointer rounded-full border px-5 py-2 editorial-label text-[10px] opacity-85 transition hover:opacity-100"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
            >
              Reveal Directly
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                strokeCountRef.current = 0;
                setRevealed(false);
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-5 py-2 editorial-label text-[10px] transition hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)]"
              style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Foil
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
