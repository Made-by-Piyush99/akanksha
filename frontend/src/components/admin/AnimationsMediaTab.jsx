import { useEffect, useState } from 'react';
import { Save, Sparkles, Upload, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { api, resolveMediaUrl } from '../../lib/api';
import { ANIMATION_PRESETS } from '../../lib/animations';

const AMBIENT_OPTIONS = [
  { id: 'stars-hearts', label: 'Floating Stars & Hearts' },
  { id: 'floating-balloons', label: 'Floating Pastel Balloons' },
  { id: 'sparkle-confetti', label: 'Twinkling Sparkles' },
  { id: 'none', label: 'Clean Background (None)' },
];

const STICKER_SLOT_META = [
  { slot: 'welcome', label: 'Welcome Screen Bear' },
  { slot: 'hero', label: 'Hero Celebration Bears' },
  { slot: 'letter', label: 'Personal Letter Bear' },
  { slot: 'cake', label: 'Birthday Cake Bears' },
  { slot: 'jar', label: 'Sweet Notes Jar Bear' },
  { slot: 'gift', label: 'Final Surprise Gift Bear' },
];

export function AnimationsMediaTab({ settings, onUpdated, notify }) {
  const [welcomeForm, setWelcomeForm] = useState({
    welcomeHeading: '',
    welcomeSubtitle: '',
    welcomeButtonText: '',
    enableRunawayNo: true,
    cakeWishMessage: '',
  });
  const [savingWelcome, setSavingWelcome] = useState(false);

  const [animForm, setAnimForm] = useState({
    animationPreset: 'kawaii-bounce',
    ambientEffect: 'stars-hearts',
  });
  const [savingAnim, setSavingAnim] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!settings) return;
    setWelcomeForm({
      welcomeHeading: settings.welcome?.heading || 'A little surprise is waiting for you...',
      welcomeSubtitle: settings.welcome?.subtitle || '',
      welcomeButtonText: settings.welcome?.buttonText || 'Open Your Surprise',
      enableRunawayNo: settings.welcome?.enableRunawayNo !== false,
      cakeWishMessage: settings.cakeWishMessage || '',
    });
    setAnimForm({
      animationPreset: settings.animations?.preset || 'kawaii-bounce',
      ambientEffect: settings.animations?.ambientEffect || 'stars-hearts',
    });
  }, [settings]);

  const handleSaveWelcome = async (e) => {
    e.preventDefault();
    setSavingWelcome(true);
    try {
      const updated = await api.updateWelcomeCake(welcomeForm);
      onUpdated(updated);
      notify('success', 'Welcome screen & cake wish message saved!');
    } catch (err) {
      notify('error', err.message || 'Could not save welcome/cake settings.');
    } finally {
      setSavingWelcome(false);
    }
  };

  const handleSaveAnimations = async (e) => {
    e.preventDefault();
    setSavingAnim(true);
    try {
      const updated = await api.updateAnimations(animForm);
      onUpdated(updated);
      notify('success', 'Animation style & ambient effects updated!');
    } catch (err) {
      notify('error', err.message || 'Could not save animation settings.');
    } finally {
      setSavingAnim(false);
    }
  };

  const handleStickerUpload = async (slot, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const fd = new FormData();
    fd.append('photo', file);
    setUploadingSlot(slot);
    setUploadProgress(0);

    try {
      const updated = await api.uploadSticker(slot, fd, setUploadProgress);
      onUpdated(updated);
      notify('success', `Updated sticker/GIF for "${slot}"!`);
    } catch (err) {
      notify('error', err.message || 'Failed to upload custom GIF/image.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleStickerReset = async (slot) => {
    try {
      const updated = await api.deleteSticker(slot);
      onUpdated(updated);
      notify('success', `Reverted "${slot}" to default cute bear GIF.`);
    } catch (err) {
      notify('error', err.message || 'Could not reset sticker.');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Dynamic Animation Style & Ambient Effects */}
      <form
        onSubmit={handleSaveAnimations}
        className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-[#e06d78]" />
          <div>
            <h2 className="font-display text-xl font-semibold">
              Animation Style &amp; Ambient Effects
            </h2>
            <p className="text-xs text-[#6c5a5f]">
              Choose how stickers bounce and what floats in the background.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries(ANIMATION_PRESETS).map(([key, preset]) => {
            const active = animForm.animationPreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setAnimForm({ ...animForm, animationPreset: key })}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#e06d78] bg-[#fae9eb]/60 ring-2 ring-[#e06d78]/20'
                    : 'border-[#edd7d9] bg-[#fdf8f5] hover:border-[#e06d78]/50'
                }`}
              >
                <div className="text-sm font-semibold text-[#2b2124]">{preset.label}</div>
                <div className="mt-0.5 text-xs text-[#6c5a5f]">{preset.description}</div>
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="ambientEffect" className="mb-1.5 block text-sm font-medium">
            Floating Background Effect
          </label>
          <select
            id="ambientEffect"
            value={animForm.ambientEffect}
            onChange={(e) => setAnimForm({ ...animForm, ambientEffect: e.target.value })}
            className="w-full max-w-sm rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          >
            {AMBIENT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={savingAnim}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {savingAnim ? 'Saving...' : 'Save Animation Settings'}
        </button>
      </form>

      {/* 2. Dynamic Welcome Screen & Cake Wish Text */}
      <form
        onSubmit={handleSaveWelcome}
        className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-xl font-semibold">
          Welcome Screen &amp; Cake Wish Message
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="welcomeHeading" className="mb-1.5 block text-xs font-medium">
              Welcome Heading
            </label>
            <input
              id="welcomeHeading"
              type="text"
              required
              value={welcomeForm.welcomeHeading}
              onChange={(e) =>
                setWelcomeForm({ ...welcomeForm, welcomeHeading: e.target.value })
              }
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="welcomeBtn" className="mb-1.5 block text-xs font-medium">
              Open Surprise Button Text
            </label>
            <input
              id="welcomeBtn"
              type="text"
              required
              value={welcomeForm.welcomeButtonText}
              onChange={(e) =>
                setWelcomeForm({ ...welcomeForm, welcomeButtonText: e.target.value })
              }
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="welcomeSub" className="mb-1.5 block text-xs font-medium">
            Welcome Subtitle
          </label>
          <textarea
            id="welcomeSub"
            rows={2}
            required
            value={welcomeForm.welcomeSubtitle}
            onChange={(e) =>
              setWelcomeForm({ ...welcomeForm, welcomeSubtitle: e.target.value })
            }
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3">
          <div>
            <span className="block text-sm font-medium">Playful Runaway &ldquo;Not Yet&rdquo; Button</span>
            <span className="text-xs text-[#6c5a5f]">
              Button dodges playfully until the visitor taps Yes
            </span>
          </div>
          <input
            type="checkbox"
            checked={welcomeForm.enableRunawayNo}
            onChange={(e) =>
              setWelcomeForm({ ...welcomeForm, enableRunawayNo: e.target.checked })
            }
            className="h-5 w-5 accent-[#e06d78]"
          />
        </label>

        <div>
          <label htmlFor="cakeWishMessage" className="mb-1.5 block text-xs font-medium">
            Custom Cake Wish Message (shown after all 5 candles are blown out; leave blank for default)
          </label>
          <textarea
            id="cakeWishMessage"
            rows={2}
            value={welcomeForm.cakeWishMessage}
            onChange={(e) =>
              setWelcomeForm({ ...welcomeForm, cakeWishMessage: e.target.value })
            }
            placeholder="Optional custom wish text..."
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingWelcome}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {savingWelcome ? 'Saving...' : 'Save Welcome & Cake Settings'}
        </button>
      </form>

      {/* 3. Dynamic GIF & Sticker Manager */}
      <div className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <ImageIcon className="h-5 w-5 text-[#e06d78]" />
          <div>
            <h2 className="font-display text-xl font-semibold">
              Dynamic Bear GIFs &amp; Custom Stickers
            </h2>
            <p className="text-xs text-[#6c5a5f]">
              Upload your own animated GIF, PNG, or WebP for any section — or keep our cute bear
              GIFs!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {STICKER_SLOT_META.map(({ slot, label }) => {
            const info = settings?.stickers?.[slot];
            const src = resolveMediaUrl(info?.url) || `/bears/bear-${slot}.gif`;
            const isUploading = uploadingSlot === slot;

            return (
              <div
                key={slot}
                className="flex items-center gap-4 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4"
              >
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edd7d9] bg-white">
                  <img src={src} alt={label} className="h-16 w-16 object-contain" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="text-sm font-semibold text-[#2b2124]">{label}</p>
                    <p className="text-[11px] text-[#6c5a5f]">
                      {info?.isCustom ? 'Custom uploaded GIF/image' : 'Default cute bear GIF'}
                    </p>
                  </div>

                  {isUploading && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#fae9eb]">
                      <div
                        className="h-full bg-[#e06d78]"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#e06d78] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95">
                      <Upload className="h-3.5 w-3.5" />
                      Upload GIF
                      <input
                        type="file"
                        accept="image/gif,image/png,image/webp,image/jpeg"
                        onChange={(e) => handleStickerUpload(slot, e)}
                        className="sr-only"
                      />
                    </label>

                    {info?.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleStickerReset(slot)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#edd7d9] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2b2124] hover:bg-[#fae9eb]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
