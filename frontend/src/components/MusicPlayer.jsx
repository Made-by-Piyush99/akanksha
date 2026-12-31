import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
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
      .catch(() => setIsPlaying(false));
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
    <div className="fixed bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.85rem)] right-[max(0.85rem,env(safe-area-inset-right))] z-40 md:bottom-[max(1rem,env(safe-area-inset-bottom))]">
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
        className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 shadow-[0_8px_22px_rgba(43,31,28,0.14)] backdrop-blur-lg transition hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-surface) 92%, transparent)',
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
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-0.5" />}
        </span>
        <span className="editorial-label max-w-[115px] truncate text-[10px]">
          {audioError ? 'Audio off' : music.title || 'Soundtrack'}
        </span>
      </button>
    </div>
  );
}
