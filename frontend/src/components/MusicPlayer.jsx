import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play } from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';

export function MusicPlayer({ music, autoStartSignal = 0 }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const audioUrl = resolveMediaUrl(music?.audioUrl);
  const visible = Boolean(music?.enabled && audioUrl);
  const targetVolume =
    typeof music?.volume === 'number' ? Math.max(0.1, Math.min(1, music.volume)) : 0.7;

  useEffect(() => {
    setIsPlaying(false);
    setAudioError(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.volume = targetVolume;
    }
  }, [audioUrl, targetVolume]);

  useEffect(() => {
    if (!autoStartSignal || !visible || !music?.autoplayOnOpen) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = targetVolume;
    audio
      .play()
      .then(() => {
        setAudioError(false);
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
      });
  }, [autoStartSignal, visible, music?.autoplayOnOpen, targetVolume]);

  if (!visible) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = targetVolume;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        setAudioError(false);
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError(true);
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40">
      <audio
        ref={audioRef}
        src={audioUrl}
        loop
        preload="metadata"
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setAudioError(true);
          setIsPlaying(false);
        }}
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? `Pause ${music.title}` : `Play ${music.title}`}
        className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-semibold shadow-lg backdrop-blur-md transition hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
          color: 'var(--brand-ink)',
        }}
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
        </span>
        <span className="max-w-[140px] truncate">
          {audioError ? 'Audio unavailable' : music.title || 'Birthday Music'}
        </span>
        <Music className="h-4 w-4 opacity-60" aria-hidden="true" />
      </button>
    </div>
  );
}
