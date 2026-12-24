import { useEffect, useState } from 'react';
import { Save, Upload, Trash2, User } from 'lucide-react';
import { api, resolveMediaUrl } from '../../lib/api';

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
];

export function BirthdayDetailsTab({ settings, onUpdated, notify }) {
  const [form, setForm] = useState({
    personName: '',
    birthdayDate: '',
    timezone: 'Asia/Kolkata',
    shortGreeting: '',
    mainMessage: '',
    senderName: '',
    footerText: '',
    footerAuthor: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);

  useEffect(() => {
    if (!settings) return;
    setForm({
      personName: settings.personName || '',
      birthdayDate: settings.birthdayDate || '',
      timezone: settings.timezone || 'Asia/Kolkata',
      shortGreeting: settings.shortGreeting || '',
      mainMessage: settings.mainMessage || '',
      senderName: settings.senderName || '',
      footerText: settings.footer?.text || '',
      footerAuthor: settings.footer?.author || '',
    });
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateBirthday(form);
      onUpdated(updated);
      notify('success', 'Birthday details saved!');
    } catch (err) {
      notify('error', err.message || 'Failed to save birthday details.');
    } finally {
      setSaving(false);
    }
  };

  const handleProfileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const fd = new FormData();
    fd.append('photo', file);
    setUploadProgress(0);
    try {
      const updated = await api.uploadProfilePhoto(fd, setUploadProgress);
      onUpdated(updated);
      notify('success', 'Profile photo updated!');
    } catch (err) {
      notify('error', err.message || 'Profile photo upload failed.');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleRemoveProfilePhoto = async () => {
    try {
      const updated = await api.deleteProfilePhoto();
      onUpdated(updated);
      notify('success', 'Profile photo removed.');
    } catch (err) {
      notify('error', err.message || 'Could not remove profile photo.');
    }
  };

  const profileUrl = resolveMediaUrl(settings?.profilePhotoUrl);

  return (
    <div className="space-y-6">
      {/* Profile Photo Card */}
      <div className="rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <h2 className="font-display mb-1 text-xl font-semibold">Profile Photo (Optional)</h2>
        <p className="mb-5 text-sm text-[#6c5a5f]">
          Displayed in the hero section above &ldquo;Happy Birthday, {form.personName || 'Name'}!&rdquo;.
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#edd7d9] bg-[#fae9eb]">
            {profileUrl ? (
              <img src={profileUrl} alt="Profile preview" className="h-full w-full object-cover" />
            ) : (
              <User className="h-9 w-9 text-[#e06d78]" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95">
              <Upload className="h-4 w-4" />
              {profileUrl ? 'Change Photo' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleProfileUpload}
                className="sr-only"
              />
            </label>

            {profileUrl && (
              <button
                type="button"
                onClick={handleRemoveProfilePhoto}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#edd7d9] px-4 py-2.5 text-sm font-medium text-[#6c5a5f] transition hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>
        </div>

        {uploadProgress !== null && (
          <div className="mt-4 max-w-xs">
            <div className="mb-1 flex justify-between text-xs text-[#6c5a5f]">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#fae9eb]">
              <div
                className="h-full bg-[#e06d78] transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Details Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-xl font-semibold">Birthday Details &amp; Footer</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="personName" className="mb-1.5 block text-sm font-medium">
              Birthday Person&apos;s Name
            </label>
            <input
              id="personName"
              type="text"
              required
              value={form.personName}
              onChange={(e) => setForm({ ...form, personName: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="senderName" className="mb-1.5 block text-sm font-medium">
              Sender Name
            </label>
            <input
              id="senderName"
              type="text"
              required
              value={form.senderName}
              onChange={(e) => setForm({ ...form, senderName: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="birthdayDate" className="mb-1.5 block text-sm font-medium">
              Birthday Date
            </label>
            <input
              id="birthdayDate"
              type="date"
              required
              value={form.birthdayDate}
              onChange={(e) => setForm({ ...form, birthdayDate: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="timezone" className="mb-1.5 block text-sm font-medium">
              Timezone (for Countdown)
            </label>
            <select
              id="timezone"
              value={COMMON_TIMEZONES.includes(form.timezone) ? form.timezone : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  setForm({ ...form, timezone: e.target.value });
                }
              }}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
              {!COMMON_TIMEZONES.includes(form.timezone) && (
                <option value="__custom__">{form.timezone}</option>
              )}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="shortGreeting" className="mb-1.5 block text-sm font-medium">
            Short Greeting
          </label>
          <input
            id="shortGreeting"
            type="text"
            required
            value={form.shortGreeting}
            onChange={(e) => setForm({ ...form, shortGreeting: e.target.value })}
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="mainMessage" className="mb-1.5 block text-sm font-medium">
            Main Birthday Message
          </label>
          <textarea
            id="mainMessage"
            rows={4}
            required
            value={form.mainMessage}
            onChange={(e) => setForm({ ...form, mainMessage: e.target.value })}
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="footerText" className="mb-1.5 block text-sm font-medium">
              Footer Text
            </label>
            <input
              id="footerText"
              type="text"
              value={form.footerText}
              onChange={(e) => setForm({ ...form, footerText: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="footerAuthor" className="mb-1.5 block text-sm font-medium">
              Made with love by (Optional Name)
            </label>
            <input
              id="footerAuthor"
              type="text"
              value={form.footerAuthor}
              onChange={(e) => setForm({ ...form, footerAuthor: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Birthday Details'}
          </button>
        </div>
      </form>
    </div>
  );
}
