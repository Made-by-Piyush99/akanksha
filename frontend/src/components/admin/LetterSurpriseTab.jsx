import { useEffect, useState } from 'react';
import { Save, Upload, Trash2, Gift } from 'lucide-react';
import { api, resolveMediaUrl } from '../../lib/api';

export function LetterSurpriseTab({ settings, onUpdated, notify }) {
  const [letterForm, setLetterForm] = useState({
    letterHeading: '',
    letterBody: '',
    senderName: '',
  });
  const [surpriseForm, setSurpriseForm] = useState({
    surpriseHeading: '',
    surpriseMessage: '',
  });
  const [savingLetter, setSavingLetter] = useState(false);
  const [savingSurprise, setSavingSurprise] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);

  useEffect(() => {
    if (!settings) return;
    setLetterForm({
      letterHeading: settings.letter?.heading || '',
      letterBody: settings.letter?.body || '',
      senderName: settings.letter?.senderName || settings.senderName || '',
    });
    setSurpriseForm({
      surpriseHeading: settings.surprise?.heading || '',
      surpriseMessage: settings.surprise?.message || '',
    });
  }, [settings]);

  const handleSaveLetter = async (e) => {
    e.preventDefault();
    setSavingLetter(true);
    try {
      const updated = await api.updateLetter(letterForm);
      onUpdated(updated);
      notify('success', 'Personal letter saved!');
    } catch (err) {
      notify('error', err.message || 'Failed to save personal letter.');
    } finally {
      setSavingLetter(false);
    }
  };

  const handleSaveSurprise = async (e) => {
    e.preventDefault();
    setSavingSurprise(true);
    try {
      const updated = await api.updateSurprise(surpriseForm);
      onUpdated(updated);
      notify('success', 'Surprise section saved!');
    } catch (err) {
      notify('error', err.message || 'Failed to save surprise section.');
    } finally {
      setSavingSurprise(false);
    }
  };

  const handleSurprisePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const fd = new FormData();
    fd.append('photo', file);
    setUploadProgress(0);
    try {
      const updated = await api.uploadSurprisePhoto(fd, setUploadProgress);
      onUpdated(updated);
      notify('success', 'Surprise photo updated!');
    } catch (err) {
      notify('error', err.message || 'Could not upload surprise photo.');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleRemoveSurprisePhoto = async () => {
    try {
      const updated = await api.deleteSurprisePhoto();
      onUpdated(updated);
      notify('success', 'Surprise photo removed.');
    } catch (err) {
      notify('error', err.message || 'Could not remove surprise photo.');
    }
  };

  const surprisePhotoUrl = resolveMediaUrl(settings?.surprise?.photoUrl);

  return (
    <div className="space-y-6">
      {/* Personal Letter Editor */}
      <form
        onSubmit={handleSaveLetter}
        className="space-y-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-xl font-semibold">Personal Letter</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="letterHeading" className="mb-1.5 block text-sm font-medium">
              Letter Heading
            </label>
            <input
              id="letterHeading"
              type="text"
              required
              value={letterForm.letterHeading}
              onChange={(e) => setLetterForm({ ...letterForm, letterHeading: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="letterSender" className="mb-1.5 block text-sm font-medium">
              From (Sender Name)
            </label>
            <input
              id="letterSender"
              type="text"
              required
              value={letterForm.senderName}
              onChange={(e) => setLetterForm({ ...letterForm, senderName: e.target.value })}
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="letterBody" className="mb-1.5 block text-sm font-medium">
            Letter Message
          </label>
          <textarea
            id="letterBody"
            rows={7}
            required
            value={letterForm.letterBody}
            onChange={(e) => setLetterForm({ ...letterForm, letterBody: e.target.value })}
            className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm leading-relaxed focus:border-[#e06d78] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={savingLetter}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {savingLetter ? 'Saving...' : 'Save Personal Letter'}
        </button>
      </form>

      {/* Final Surprise Editor */}
      <div className="space-y-5 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <h2 className="font-display text-xl font-semibold">Final Surprise Section</h2>

        <form onSubmit={handleSaveSurprise} className="space-y-4">
          <div>
            <label htmlFor="surpriseHeading" className="mb-1.5 block text-sm font-medium">
              Surprise Heading
            </label>
            <input
              id="surpriseHeading"
              type="text"
              required
              value={surpriseForm.surpriseHeading}
              onChange={(e) =>
                setSurpriseForm({ ...surpriseForm, surpriseHeading: e.target.value })
              }
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="surpriseMessage" className="mb-1.5 block text-sm font-medium">
              Surprise Reveal Message
            </label>
            <textarea
              id="surpriseMessage"
              rows={4}
              required
              value={surpriseForm.surpriseMessage}
              onChange={(e) =>
                setSurpriseForm({ ...surpriseForm, surpriseMessage: e.target.value })
              }
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm leading-relaxed focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingSurprise}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingSurprise ? 'Saving...' : 'Save Surprise Text'}
          </button>
        </form>

        <div className="border-t border-[#edd7d9] pt-5">
          <h3 className="mb-2 text-sm font-semibold">Optional Surprise Photo</h3>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-32 items-center justify-center overflow-hidden rounded-2xl border border-[#edd7d9] bg-[#fdf8f5]">
              {surprisePhotoUrl ? (
                <img
                  src={surprisePhotoUrl}
                  alt="Surprise preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Gift className="h-7 w-7 text-[#e06d78]" />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2 text-sm font-semibold text-[#2b2124] hover:bg-[#fae9eb]">
                <Upload className="h-4 w-4 text-[#e06d78]" />
                {surprisePhotoUrl ? 'Replace Photo' : 'Upload Surprise Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleSurprisePhoto}
                  className="sr-only"
                />
              </label>

              {surprisePhotoUrl && (
                <button
                  type="button"
                  onClick={handleRemoveSurprisePhoto}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              )}
            </div>
          </div>

          {uploadProgress !== null && (
            <div className="mt-3 max-w-xs">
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
      </div>
    </div>
  );
}
