import { useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { api } from '../../lib/api';

const CHARACTER_OPTIONS = [
  { value: 'panda-wave', label: 'Panda Wave' },
  { value: 'panda-happy', label: 'Panda Happy' },
  { value: 'cat-purr', label: 'Kitty Purr' },
  { value: 'cat-pout', label: 'Kitty Pout' },
  { value: 'trio-party', label: 'Panda+Bear+Cat Trio' },
  { value: 'bear-letter', label: 'Bear Letter' },
];

const ENV_THEMES = ['rose', 'lavender', 'butter', 'mint'];

export function KawaiiFunTab({ settings, onUpdated, notify }) {
  const [lockEnabled, setLockEnabled] = useState(settings.lock?.enabled !== false);
  const [newPin, setNewPin] = useState('');
  const [lockHint, setLockHint] = useState(
    settings.lock?.hint || 'Akanksha ki birthday date (DDMM — e.g. 0701)'
  );
  const [openWhen, setOpenWhen] = useState(() =>
    (settings.openWhen || []).map((item) => ({ ...item }))
  );
  const [wheelPrizes, setWheelPrizes] = useState(() =>
    (settings.wheelPrizes || []).map((item) => ({ ...item }))
  );
  const [giftBoxes, setGiftBoxes] = useState(() =>
    (settings.giftBoxes || []).map((item) => ({ ...item }))
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (newPin && !/^\d{4}$/.test(newPin)) {
      notify('error', 'New PIN must be exactly 4 digits (e.g. 0701).');
      return;
    }
    setSaving(true);
    try {
      const updated = await api.updateKawaiiFun({
        lockEnabled,
        newPin: newPin.trim(),
        lockHint: lockHint.trim(),
        openWhen,
        wheelPrizes,
        giftBoxes,
      });
      onUpdated(updated);
      setNewPin('');
      notify('success', 'Lock screen, Open When, Treat Wheel & Gift Boxes saved!');
    } catch (err) {
      notify('error', err.message || 'Could not save Lock & Fun settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Phone Passcode Lock */}
      <section className="rounded-3xl border border-[#1c1614]/12 bg-[#fcfaf6] p-6">
        <div className="mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-[#c44569]" />
          <h2 className="font-display text-2xl font-medium italic">Phone Passcode Lock Screen</h2>
        </div>

        <label className="mb-4 flex cursor-pointer items-center gap-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={lockEnabled}
            onChange={(e) => setLockEnabled(e.target.checked)}
            className="h-4 w-4 accent-[#c44569]"
          />
          <span>Show Phone Lock Screen (Notification → 4-digit PIN → Hold Heart Scanner)</span>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lock-new-pin" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#665852]">
              New 4-Digit PIN (blank = keep current)
            </label>
            <input
              id="lock-new-pin"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder={settings.lock?.hasPin ? 'PIN is set (4 digits)' : 'e.g. 0701'}
              className="w-full rounded-xl border border-[#1c1614]/18 bg-white px-3.5 py-2.5 text-sm focus:border-[#c44569] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lock-hint" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#665852]">
              Hint Message
            </label>
            <input
              id="lock-hint"
              type="text"
              required
              maxLength={140}
              value={lockHint}
              onChange={(e) => setLockHint(e.target.value)}
              className="w-full rounded-xl border border-[#1c1614]/18 bg-white px-3.5 py-2.5 text-sm focus:border-[#c44569] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Treat Wheel Prizes */}
      <section className="rounded-3xl border border-[#1c1614]/12 bg-[#fcfaf6] p-6">
        <h2 className="font-display mb-4 text-2xl font-medium italic">Spin the Treat Wheel Prizes</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {wheelPrizes.map((slice, idx) => (
            <div key={idx} className="flex items-center gap-2 rounded-xl border border-[#1c1614]/10 bg-white p-2.5">
              <input
                type="color"
                aria-label={`Color for slice ${idx + 1}`}
                value={slice.color}
                onChange={(e) => {
                  const next = [...wheelPrizes];
                  next[idx] = { ...next[idx], color: e.target.value };
                  setWheelPrizes(next);
                }}
                className="h-9 w-10 shrink-0 cursor-pointer rounded border-0 bg-transparent"
              />
              <input
                type="text"
                required
                maxLength={40}
                value={slice.label}
                onChange={(e) => {
                  const next = [...wheelPrizes];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setWheelPrizes(next);
                }}
                className="w-full rounded-lg border border-[#1c1614]/12 px-3 py-1.5 text-sm focus:border-[#c44569] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 3 Mystery Gift Boxes */}
      <section className="rounded-3xl border border-[#1c1614]/12 bg-[#fcfaf6] p-6">
        <h2 className="font-display mb-4 text-2xl font-medium italic">3 Mystery Gift Boxes</h2>
        <div className="space-y-4">
          {giftBoxes.map((box, idx) => (
            <div key={box.id || idx} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#1c1614]/10 bg-white p-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Badge (e.g. Gift 01)"
                value={box.badge}
                onChange={(e) => {
                  const next = [...giftBoxes];
                  next[idx] = { ...next[idx], badge: e.target.value };
                  setGiftBoxes(next);
                }}
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-xs font-medium"
              />
              <input
                type="text"
                required
                placeholder="Gift title"
                value={box.title}
                onChange={(e) => {
                  const next = [...giftBoxes];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setGiftBoxes(next);
                }}
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-sm font-medium"
              />
              <select
                value={box.character}
                onChange={(e) => {
                  const next = [...giftBoxes];
                  next[idx] = { ...next[idx], character: e.target.value };
                  setGiftBoxes(next);
                }}
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-xs"
              >
                {CHARACTER_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <textarea
                rows={2}
                required
                value={box.message}
                onChange={(e) => {
                  const next = [...giftBoxes];
                  next[idx] = { ...next[idx], message: e.target.value };
                  setGiftBoxes(next);
                }}
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-sm sm:col-span-3"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Open When Envelopes */}
      <section className="rounded-3xl border border-[#1c1614]/12 bg-[#fcfaf6] p-6">
        <h2 className="font-display mb-4 text-2xl font-medium italic">&ldquo;Open When...&rdquo; Envelopes</h2>
        <div className="space-y-4">
          {openWhen.map((env, idx) => (
            <div key={env.id || idx} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#1c1614]/10 bg-white p-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={env.label}
                onChange={(e) => {
                  const next = [...openWhen];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setOpenWhen(next);
                }}
                placeholder="Envelope label"
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-xs font-semibold"
              />
              <input
                type="text"
                required
                value={env.title}
                onChange={(e) => {
                  const next = [...openWhen];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setOpenWhen(next);
                }}
                placeholder="Popup heading"
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={env.theme}
                  onChange={(e) => {
                    const next = [...openWhen];
                    next[idx] = { ...next[idx], theme: e.target.value };
                    setOpenWhen(next);
                  }}
                  className="w-1/2 rounded-lg border border-[#1c1614]/15 px-2 py-2 text-xs"
                >
                  {ENV_THEMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <select
                  value={env.character}
                  onChange={(e) => {
                    const next = [...openWhen];
                    next[idx] = { ...next[idx], character: e.target.value };
                    setOpenWhen(next);
                  }}
                  className="w-1/2 rounded-lg border border-[#1c1614]/15 px-2 py-2 text-xs"
                >
                  {CHARACTER_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={env.message}
                onChange={(e) => {
                  const next = [...openWhen];
                  next[idx] = { ...next[idx], message: e.target.value };
                  setOpenWhen(next);
                }}
                className="rounded-lg border border-[#1c1614]/15 px-3 py-2 text-sm sm:col-span-3"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#c44569] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-92 disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saving ? 'Saving...' : 'Save Lock & Fun Settings'}
      </button>
    </form>
  );
}
