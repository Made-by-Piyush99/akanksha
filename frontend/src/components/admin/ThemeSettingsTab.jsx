import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../../lib/api';
import { THEME_PRESETS } from '../../lib/themes';

const SECTION_LABELS = [
  { key: 'welcome', label: 'Welcome / Surprise Screen' },
  { key: 'hero', label: 'Birthday Hero Greeting' },
  { key: 'countdown', label: 'Timezone Countdown' },
  { key: 'gallery', label: 'Photo Memories Gallery' },
  { key: 'letter', label: 'Personal Letter Envelope' },
  { key: 'cake', label: 'Interactive Birthday Cake' },
  { key: 'reasonsJar', label: 'Sweet Notes Bear Jar' },
  { key: 'games', label: 'Birthday Mini-Games Hub' },
  { key: 'scratchCard', label: 'Scratch Card Gift Pass' },
  { key: 'wishes', label: 'Friends & Family Wishes Wall' },
  { key: 'surprise', label: 'Final Surprise Reveal' },
  { key: 'footer', label: 'Footer' },
];

export function ThemeSettingsTab({ settings, onUpdated, notify }) {
  const [form, setForm] = useState({
    primaryColor: '#e06d78',
    backgroundColor: '#fdf8f5',
    celebrationTheme: 'pastel-rose',
    showBearGifs: true,
    visibleSections: {
      welcome: true,
      hero: true,
      countdown: true,
      gallery: true,
      letter: true,
      cake: true,
      reasonsJar: true,
      games: true,
      scratchCard: true,
      wishes: true,
      surprise: true,
      footer: true,
    },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings?.theme) return;
    setForm({
      primaryColor: settings.theme.primaryColor || '#e06d78',
      backgroundColor: settings.theme.backgroundColor || '#fdf8f5',
      celebrationTheme: settings.theme.celebrationTheme || 'pastel-rose',
      showBearGifs: settings.theme.showBearGifs !== false,
      visibleSections: { ...settings.theme.visibleSections },
    });
  }, [settings]);

  const applyPreset = (key) => {
    const preset = THEME_PRESETS[key];
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      celebrationTheme: key,
      primaryColor: preset.primaryColor,
      backgroundColor: preset.backgroundColor,
    }));
  };

  const toggleSection = (key) => {
    setForm((prev) => ({
      ...prev,
      visibleSections: {
        ...prev.visibleSections,
        [key]: !prev.visibleSections[key],
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateTheme(form);
      onUpdated(updated);
      notify('success', 'Theme & section visibility saved!');
    } catch (err) {
      notify('error', err.message || 'Could not save theme settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <h2 className="font-display mb-1 text-xl font-semibold">Celebration Theme</h2>
        <p className="mb-5 text-sm text-[#6c5a5f]">
          Pick a pastel theme preset or customize the primary and background colours.
        </p>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Object.entries(THEME_PRESETS).map(([key, preset]) => {
            const active = form.celebrationTheme === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#e06d78] bg-[#fae9eb]/60 ring-2 ring-[#e06d78]/20'
                    : 'border-[#edd7d9] bg-[#fdf8f5] hover:border-[#e06d78]/50'
                }`}
              >
                <div className="flex shrink-0 -space-x-2">
                  <span
                    className="h-8 w-8 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: preset.primaryColor }}
                  />
                  <span
                    className="h-8 w-8 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: preset.backgroundColor }}
                  />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#2b2124]">{preset.label}</div>
                  <div className="text-xs text-[#6c5a5f]">{preset.description}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="primaryColor" className="mb-1.5 block text-sm font-medium">
              Primary Colour
            </label>
            <div className="flex items-center gap-3">
              <input
                id="primaryColor"
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="h-11 w-14 cursor-pointer rounded-xl border border-[#edd7d9] bg-white p-1"
              />
              <input
                type="text"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                aria-label="Primary colour hex code"
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2.5 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="backgroundColor" className="mb-1.5 block text-sm font-medium">
              Background Colour
            </label>
            <div className="flex items-center gap-3">
              <input
                id="backgroundColor"
                type="color"
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                className="h-11 w-14 cursor-pointer rounded-xl border border-[#edd7d9] bg-white p-1"
              />
              <input
                type="text"
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                aria-label="Background colour hex code"
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-3.5 py-2.5 font-mono text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <h2 className="font-display mb-1 text-xl font-semibold">Show / Hide Sections</h2>
        <p className="mb-5 text-sm text-[#6c5a5f]">
          Choose which sections appear on the public birthday website.
        </p>

        <div className="mb-4 mt-2">
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3">
            <div>
              <span className="block text-sm font-medium text-[#2b2124]">
                Cute Kawaii Bear GIF Companions
              </span>
              <span className="text-xs text-[#6c5a5f]">
                Show animated bear GIF stickers on welcome, hero, envelope, cake, jar &amp; gift
              </span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form.showBearGifs)}
              onChange={() =>
                setForm((prev) => ({ ...prev, showBearGifs: !prev.showBearGifs }))
              }
              className="h-5 w-5 accent-[#e06d78]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SECTION_LABELS.map(({ key, label }) => {
            const checked = Boolean(form.visibleSections[key]);
            return (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3"
              >
                <span className="text-sm font-medium text-[#2b2124]">{label}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSection(key)}
                  className="h-5 w-5 accent-[#e06d78]"
                />
              </label>
            );
          })}
        </div>

        <div className="mt-6">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Theme & Visibility'}
          </button>
        </div>
      </div>
    </form>
  );
}
