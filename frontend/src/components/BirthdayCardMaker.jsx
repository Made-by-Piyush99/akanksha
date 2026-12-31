import { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { StickerBadge } from './CuteDoodles';

const FRAME_STYLES = [
  {
    id: 'blush',
    name: 'Blush Scrapbook',
    bg: '#fff3f6',
    card: '#ffffff',
    accent: '#c44569',
    soft: '#f8ced9',
    text: '#342322',
    badge: 'HAPPY BIRTHDAY ♡',
  },
  {
    id: 'party',
    name: 'Panda & Cat Party',
    bg: '#fdf6e4',
    card: '#fffef9',
    accent: '#b85c2e',
    soft: '#fae0a2',
    text: '#2d2018',
    badge: 'CUTEST DAY EVER ✨',
  },
  {
    id: 'lavender',
    name: 'Dreamy Lavender',
    bg: '#f2ebfa',
    card: '#ffffff',
    accent: '#7a5197',
    soft: '#dfd0f2',
    text: '#261d31',
    badge: 'BIRTHDAY QUEEN 👑',
  },
];

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

/**
 * 1-Tap Downloadable Birthday Card Frame (1080x1350 crisp PNG).
 * Lets the visitor pick any uploaded photo + cute frame theme & save directly to phone!
 */
export function BirthdayCardMaker({ photos = [], profilePhotoUrl, personName = 'Akanksha', onDownloaded }) {
  const canvasRef = useRef(null);
  const allOptions = [
    ...(profilePhotoUrl
      ? [{ id: 'profile', title: 'Cover Portrait', imageUrl: profilePhotoUrl }]
      : []),
    ...photos,
  ];

  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);
  const [rendering, setRendering] = useState(false);

  const selectedPhoto = allOptions[selectedPhotoIdx] || null;
  const frame = FRAME_STYLES[frameIdx];

  useEffect(() => {
    let active = true;

    async function renderCard() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      setRendering(true);

      const W = 1080;
      const H = 1350;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Background with cute pastel polka dots
      ctx.fillStyle = frame.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = frame.soft;
      for (let y = 36; y < H; y += 64) {
        for (let x = 36; x < W; x += 64) {
          ctx.beginPath();
          ctx.arc(x + ((y / 64) % 2 === 0 ? 0 : 28), y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Outer Polaroid card with soft shadow
      ctx.save();
      ctx.shadowColor = 'rgba(52, 35, 34, 0.14)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = frame.card;
      drawRoundedRect(ctx, 88, 128, W - 176, H - 256, 44);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = frame.soft;
      ctx.lineWidth = 6;
      drawRoundedRect(ctx, 88, 128, W - 176, H - 256, 44);
      ctx.stroke();

      // Washi tape strip across top center
      ctx.save();
      ctx.translate(W / 2, 126);
      ctx.rotate(-0.04);
      ctx.fillStyle = frame.soft;
      drawRoundedRect(ctx, -125, -24, 250, 48, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 5;
      for (let sx = -110; sx < 120; sx += 26) {
        ctx.beginPath();
        ctx.moveTo(sx, -24);
        ctx.lineTo(sx - 18, 24);
        ctx.stroke();
      }
      ctx.restore();

      // Top badge pill
      ctx.fillStyle = frame.soft;
      drawRoundedRect(ctx, W / 2 - 205, 58, 410, 50, 25);
      ctx.fill();
      ctx.fillStyle = frame.accent;
      ctx.font = '700 22px "Fredoka", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(frame.badge, W / 2, 84);

      // Load photo + cute trio stickers
      const [photoImg, pandaImg, catImg] = await Promise.all([
        loadImage(selectedPhoto ? resolveMediaUrl(selectedPhoto.imageUrl) : null),
        loadImage('/characters/panda-wave.gif'),
        loadImage('/characters/cat-purr.gif'),
      ]);
      if (!active) return;

      // Photo frame clipped box with smart top-weighted crop (unclipped faces & crowns!)
      const px = 136;
      const py = 186;
      const pw = W - 272;
      const ph = 810;

      ctx.save();
      drawRoundedRect(ctx, px, py, pw, ph, 28);
      ctx.clip();
      ctx.fillStyle = frame.soft;
      ctx.fillRect(px, py, pw, ph);
      if (photoImg) {
        const ir = photoImg.width / photoImg.height;
        const br = pw / ph;
        let dw = pw;
        let dh = ph;
        let dx = px;
        let dy = py;
        if (ir > br) {
          dh = ph;
          dw = ph * ir;
          dx = px - (dw - pw) / 2;
        } else {
          dw = pw;
          dh = pw / ir;
          dy = py - (dh - ph) * 0.1; // Keep head/crown unclipped!
        }
        ctx.drawImage(photoImg, dx, dy, dw, dh);
      }
      ctx.restore();

      // Cute Panda & Cat stickers flanking bottom corners of the card
      if (pandaImg) ctx.drawImage(pandaImg, 96, 945, 175, 175);
      if (catImg) ctx.drawImage(catImg, W - 271, 945, 175, 175);

      // Title typography
      ctx.fillStyle = frame.accent;
      ctx.font = '600 54px "Fredoka", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Happy Birthday,', W / 2, 1068);

      ctx.fillStyle = frame.text;
      ctx.font = 'italic 600 72px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(`${personName}! ♡`, W / 2, 1142);

      // Tiny caption footer
      ctx.fillStyle = frame.accent;
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText('WITH PANDA, BEAR & CAT HUGS · ED. 01', W / 2, 1280);

      setRendering(false);
    }

    renderCard();
    return () => {
      active = false;
    };
  }, [selectedPhoto, frame, personName]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Happy-Birthday-${personName.replace(/[^a-z0-9]/gi, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onDownloaded?.();
    }, 'image/png');
  };

  if (allOptions.length === 0) return null;

  return (
    <section
      id="card-maker"
      aria-labelledby="card-maker-heading"
      className="border-b py-12 sm:py-16"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-5 sm:px-8 md:grid-cols-12">
        {/* Live Preview Canvas */}
        <div className="mx-auto w-full max-w-[300px] sm:max-w-[330px] md:col-span-5">
          <div className="keepsake-card overflow-hidden rounded-[26px] p-2">
            <canvas
              ref={canvasRef}
              aria-label={`Downloadable birthday card preview for ${personName}`}
              className="block h-auto w-full rounded-[20px]"
            />
          </div>
        </div>

        {/* Picker Controls */}
        <div className="space-y-5 md:col-span-7">
          <div>
            <StickerBadge icon="sparkle" className="mb-2.5">
              Birthday Card Maker
            </StickerBadge>
            <h2 id="card-maker-heading" className="font-kawaii text-3xl font-semibold sm:text-4xl">
              Save Your Cute Card
            </h2>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
              Apni favorite photo + frame choose karo aur 1-tap mein phone gallery mein save karo!
            </p>
          </div>

          {/* Photo Thumbnail Picker */}
          <div>
            <span className="editorial-label mb-2 block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
              1. Pick Photo
            </span>
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
              {allOptions.map((photo, idx) => {
                const active = idx === selectedPhotoIdx;
                return (
                  <button
                    key={photo.id || idx}
                    type="button"
                    onClick={() => setSelectedPhotoIdx(idx)}
                    aria-label={`Use photo ${photo.title}`}
                    className="h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition"
                    style={{
                      borderColor: active ? 'var(--brand-primary)' : 'transparent',
                      opacity: active ? 1 : 0.7,
                    }}
                  >
                    <img
                      src={resolveMediaUrl(photo.imageUrl)}
                      alt={photo.title}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frame Theme Picker */}
          <div>
            <span className="editorial-label mb-2 block text-[10px]" style={{ color: 'var(--brand-muted)' }}>
              2. Pick Cute Frame
            </span>
            <div className="flex flex-wrap gap-2">
              {FRAME_STYLES.map((st, idx) => {
                const active = idx === frameIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setFrameIdx(idx)}
                    className="min-h-10 cursor-pointer rounded-full border-2 px-4 py-1.5 font-kawaii text-xs font-medium transition"
                    style={{
                      backgroundColor: active ? st.accent : st.bg,
                      borderColor: active ? st.accent : st.soft,
                      color: active ? '#fff' : st.text,
                    }}
                  >
                    {st.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={rendering}
            onClick={handleDownload}
            className="kawaii-btn inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 font-kawaii text-sm font-semibold sm:w-auto"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            {rendering ? (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Rendering Card...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                Save Card to Phone (PNG)
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
