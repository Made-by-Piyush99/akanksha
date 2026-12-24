import { useEffect, useState } from 'react';
import { Music, Upload, Trash2, Save, Sparkles, Volume2 } from 'lucide-react';
import { api, resolveMediaUrl } from '../../lib/api';

export function MusicSettingsTab({ settings, onUpdated, notify }) {
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicTitle, setMusicTitle] = useState('Birthday Melody');
  const [musicAutoplayOnOpen, setMusicAutoplayOnOpen] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.7);
  const [saving, setSaving] = useState(false);
  const [usingBuiltin, setUsingBuiltin] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);

  useEffect(() => {
    if (!settings?.music) return;
    setMusicEnabled(Boolean(settings.music.configuredEnabled));
    setMusicTitle(settings.music.title || 'Birthday Melody');
    setMusicAutoplayOnOpen(settings.music.autoplayOnOpen !== false);
    setMusicVolume(
      typeof settings.music.volume === 'number' ? settings.music.volume : 0.7
    );
  }, [settings]);

  const audioUrl = resolveMediaUrl(settings?.music?.audioUrl);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const fd = new FormData();
    fd.append('audio', file);
    fd.append('musicTitle', musicTitle);
    setUploadProgress(0);

    try {
      const updated = await api.uploadMusic(fd, setUploadProgress);
      onUpdated(updated);
      notify('success', 'MP3 / audio uploaded and enabled!');
    } catch (err) {
      notify('error', err.message || 'Audio upload failed.');
    } finally {
      setUploadProgress(null);
    }
  };

  const handleUseBuiltin = async () => {
    setUsingBuiltin(true);
    try {
      const updated = await api.useBuiltinMusic();
      onUpdated(updated);
      notify('success', 'Built-in Soft Birthday Music-Box MP3 activated!');
    } catch (err) {
      notify('error', err.message || 'Could not activate built-in melody.');
    } finally {
      setUsingBuiltin(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateMusicSettings({
        musicEnabled,
        musicTitle,
        musicAutoplayOnOpen,
        musicVolume,
      });
      onUpdated(updated);
      notify('success', 'Music settings saved!');
    } catch (err) {
      notify('error', err.message || 'Failed to save music settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMusic = async () => {
    try {
      const updated = await api.deleteMusic();
      onUpdated(updated);
      notify('success', 'Audio file removed.');
    } catch (err) {
      notify('error', err.message || 'Could not remove audio file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fae9eb] text-[#e06d78]">
            <Music className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold">
              Dynamic Background Music (MP3)
            </h2>
            <p className="text-xs text-[#6c5a5f]">
              Upload your own permitted MP3/WAV/OGG/M4A or activate our built-in royalty-free
              music-box MP3.
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95">
            <Upload className="h-4 w-4" />
            {audioUrl ? 'Replace MP3 / Audio' : 'Upload MP3 / Audio'}
            <input
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            disabled={usingBuiltin}
            onClick={handleUseBuiltin}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm font-semibold text-[#2b2124] transition hover:bg-[#fae9eb] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-[#e06d78]" />
            {usingBuiltin ? 'Loading...' : 'Use Built-in Music-Box MP3'}
          </button>

          {audioUrl && (
            <button
              type="button"
              onClick={handleRemoveMusic}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Remove Audio
            </button>
          )}
        </div>

        {uploadProgress !== null && (
          <div className="mb-5 max-w-sm">
            <div className="mb-1 flex justify-between text-xs text-[#6c5a5f]">
              <span>Uploading audio...</span>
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

        {audioUrl ? (
          <div className="mb-5 rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] p-4">
            <p className="mb-2 text-xs font-medium text-[#6c5a5f]">Current Audio Preview:</p>
            <audio controls src={audioUrl} className="w-full" />
          </div>
        ) : (
          <p className="mb-5 rounded-2xl border border-dashed border-[#edd7d9] bg-[#fdf8f5] p-4 text-sm text-[#6c5a5f]">
            No audio set yet. Upload an MP3 or click &ldquo;Use Built-in Music-Box MP3&rdquo; above!
          </p>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-4 border-t border-[#edd7d9] pt-5">
          <div>
            <label htmlFor="musicTitle" className="mb-1.5 block text-sm font-medium">
              Music Button Label
            </label>
            <input
              id="musicTitle"
              type="text"
              required
              value={musicTitle}
              onChange={(e) => setMusicTitle(e.target.value)}
              className="w-full max-w-md rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none"
            />
          </div>

          <div className="max-w-md space-y-2">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-[#e06d78]" />
                Default Volume
              </span>
              <span className="font-mono text-xs text-[#6c5a5f]">
                {Math.round(musicVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={musicVolume}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="w-full accent-[#e06d78]"
            />
          </div>

          <label className="flex max-w-md cursor-pointer items-center justify-between rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3">
            <span className="text-sm font-medium">Show Music Button on Public Page</span>
            <input
              type="checkbox"
              checked={musicEnabled}
              onChange={(e) => setMusicEnabled(e.target.checked)}
              className="h-5 w-5 accent-[#e06d78]"
            />
          </label>

          <label className="flex max-w-md cursor-pointer items-center justify-between rounded-2xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-3">
            <div>
              <span className="block text-sm font-medium">
                Start Music When Clicking &ldquo;Open Your Surprise&rdquo;
              </span>
              <span className="text-xs text-[#6c5a5f]">
                Plays immediately after the visitor clicks to open (browser-safe)
              </span>
            </div>
            <input
              type="checkbox"
              checked={musicAutoplayOnOpen}
              onChange={(e) => setMusicAutoplayOnOpen(e.target.checked)}
              className="h-5 w-5 accent-[#e06d78]"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Music Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
