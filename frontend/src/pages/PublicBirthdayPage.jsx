import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { api, resolveMediaUrl } from '../lib/api';
import { getThemeStyles } from '../lib/themes';
import { getAnimationPreset } from '../lib/animations';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { AmbientEffectsOverlay } from '../components/AmbientEffectsOverlay';
import { WelcomeScreen } from '../components/WelcomeScreen';
import { HeroSection } from '../components/HeroSection';
import { CountdownSection } from '../components/CountdownSection';
import { GallerySection } from '../components/GallerySection';
import { LetterSection } from '../components/LetterSection';
import { CakeSection } from '../components/CakeSection';
import { ReasonsJarSection } from '../components/ReasonsJarSection';
import { GamesHubSection } from '../components/GamesHubSection';
import { ScratchCardSection } from '../components/ScratchCardSection';
import { WishesSection } from '../components/WishesSection';
import { SurpriseSection } from '../components/SurpriseSection';
import { MusicPlayer } from '../components/MusicPlayer';
import { FooterSection } from '../components/FooterSection';

export function PublicBirthdayPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [musicStartSignal, setMusicStartSignal] = useState(0);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const payload = await api.getPublicBirthday();
      setData(payload);
      if (payload?.theme?.visibleSections?.welcome === false) {
        setOpened(true);
      }
      if (payload?.personName) {
        document.title = `Happy Birthday, ${payload.personName}!`;
      }
    } catch (err) {
      setError(err.message || 'Could not load birthday celebration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerConfetti = () => {
    setConfettiBurstKey((k) => k + 1);
  };

  const handleOpenSurprise = () => {
    setOpened(true);
    triggerConfetti();
    setMusicStartSignal((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWishAdded = (newWish) => {
    if (!newWish) return;
    setData((prev) =>
      prev ? { ...prev, wishes: [newWish, ...(prev.wishes || [])] } : prev
    );
  };

  const themeInfo = getThemeStyles(data?.theme);
  const sections = data?.theme?.visibleSections || {};
  const showBearGifs = data?.theme?.showBearGifs !== false;
  const animationPreset = getAnimationPreset(data?.animations?.preset);
  const ambientEffect = data?.animations?.ambientEffect || 'stars-hearts';

  const getStickerUrl = (slot) => resolveMediaUrl(data?.stickers?.[slot]?.url);

  if (loading) {
    return (
      <div
        className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
        style={themeInfo.cssVars}
      >
        <div
          className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
          style={{ borderColor: 'var(--brand-primary)', borderTopColor: 'transparent' }}
        />
        <p className="font-display text-xl" style={{ color: 'var(--brand-muted)' }}>
          Preparing your celebration...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#fdf8f5] px-6 text-center">
        <div className="max-w-md rounded-3xl border border-[#edd7d9] bg-white p-8 shadow-sm">
          <h1 className="font-display mb-2 text-2xl font-semibold text-[#2b2124]">
            Unable to load celebration
          </h1>
          <p className="mb-6 text-sm text-[#6c5a5f]">
            {error || 'Please verify that the backend server is running.'}
          </p>
          <button
            type="button"
            onClick={loadData}
            className="min-h-11 cursor-pointer rounded-full bg-[#e06d78] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const showWelcome = sections.welcome !== false && !opened;

  return (
    <div
      className="relative min-h-[100dvh] overflow-x-clip transition-colors duration-300"
      style={{
        ...themeInfo.cssVars,
        backgroundColor: 'var(--brand-bg)',
        color: 'var(--brand-ink)',
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black focus:shadow-lg"
      >
        Skip to main content
      </a>

      <ConfettiCanvas burstKey={confettiBurstKey} colors={themeInfo.confettiColors} />
      {!showWelcome && <AmbientEffectsOverlay effect={ambientEffect} />}

      <AnimatePresence mode="wait">
        {showWelcome ? (
          <WelcomeScreen
            key="welcome-screen"
            personName={data.personName}
            welcome={data.welcome}
            stickerUrl={getStickerUrl('welcome')}
            showBearGifs={showBearGifs}
            animationPreset={animationPreset}
            onOpen={handleOpenSurprise}
          />
        ) : (
          <div key="main-celebration" className="relative z-20">
            {sections.hero !== false && (
              <HeroSection
                data={data}
                stickerUrl={getStickerUrl('hero')}
                showBearGifs={showBearGifs}
                animationPreset={animationPreset}
              />
            )}

            <main id="main-content">
              {sections.countdown !== false && (
                <CountdownSection
                  birthdayDate={data.birthdayDate}
                  timezone={data.timezone}
                  personName={data.personName}
                />
              )}

              {sections.gallery !== false && <GallerySection photos={data.photos} />}

              {sections.letter !== false && (
                <LetterSection
                  letter={data.letter}
                  personName={data.personName}
                  stickerUrl={getStickerUrl('letter')}
                  showBearGifs={showBearGifs}
                  animationPreset={animationPreset}
                />
              )}

              {sections.cake !== false && (
                <CakeSection
                  personName={data.personName}
                  cakeWishMessage={data.cakeWishMessage}
                  stickerUrl={getStickerUrl('cake')}
                  showBearGifs={showBearGifs}
                  animationPreset={animationPreset}
                  onAllCandlesBlown={triggerConfetti}
                />
              )}

              {sections.reasonsJar !== false && (
                <ReasonsJarSection
                  reasons={data.specialReasons}
                  personName={data.personName}
                  stickerUrl={getStickerUrl('jar')}
                  showBearGifs={showBearGifs}
                  animationPreset={animationPreset}
                />
              )}

              {sections.games !== false && (
                <GamesHubSection
                  photos={data.photos}
                  quizQuestions={data.quizQuestions}
                  onWinConfetti={triggerConfetti}
                />
              )}

              {sections.scratchCard !== false && (
                <ScratchCardSection
                  scratchCard={data.scratchCard}
                  onRevealed={triggerConfetti}
                />
              )}

              {sections.wishes !== false && (
                <WishesSection
                  wishes={data.wishes}
                  personName={data.personName}
                  onWishAdded={handleWishAdded}
                />
              )}

              {sections.surprise !== false && (
                <SurpriseSection
                  surprise={data.surprise}
                  stickerUrl={getStickerUrl('gift')}
                  showBearGifs={showBearGifs}
                  animationPreset={animationPreset}
                  onReveal={triggerConfetti}
                />
              )}
            </main>

            {sections.footer !== false && <FooterSection footer={data.footer} />}
          </div>
        )}
      </AnimatePresence>

      <MusicPlayer music={data.music} autoStartSignal={musicStartSignal} />
    </div>
  );
}
