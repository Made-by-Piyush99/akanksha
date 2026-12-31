import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { api, resolveMediaUrl } from '../lib/api';
import { getThemeStyles } from '../lib/themes';
import { getAnimationPreset } from '../lib/animations';
import { ConfettiCanvas } from '../components/ConfettiCanvas';
import { AmbientEffectsOverlay } from '../components/AmbientEffectsOverlay';
import { CuteTapHearts } from '../components/CuteTapHearts';
import { PocketBuddy } from '../components/PocketBuddy';
import { MobileBottomDock } from '../components/MobileBottomDock';
import { EditorialMasthead } from '../components/EditorialMasthead';
import { PhoneLockScreen } from '../components/PhoneLockScreen';
import { WelcomeScreen } from '../components/WelcomeScreen';
import { HeroSection } from '../components/HeroSection';
import { PhotoStoriesSection } from '../components/PhotoStoriesSection';
import { CountdownSection } from '../components/CountdownSection';
import { CuteMeterSection } from '../components/CuteMeterSection';
import { MysteryGiftsSection } from '../components/MysteryGiftsSection';
import { TreatWheelSection } from '../components/TreatWheelSection';
import { OpenWhenSection } from '../components/OpenWhenSection';
import { GallerySection } from '../components/GallerySection';
import { LetterSection } from '../components/LetterSection';
import { CakeSection } from '../components/CakeSection';
import { ReasonsJarSection } from '../components/ReasonsJarSection';
import { GamesHubSection } from '../components/GamesHubSection';
import { ScratchCardSection } from '../components/ScratchCardSection';
import { BirthdayCardMaker } from '../components/BirthdayCardMaker';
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
      if (
        payload?.theme?.visibleSections?.welcome === false &&
        payload?.lock?.enabled === false
      ) {
        setOpened(true);
      }
      if (payload?.personName) {
        document.title = `Happy Birthday, ${payload.personName} ♡`;
      }
    } catch (err) {
      setError(err.message || 'Could not load birthday surprise.');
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
  const coverImageUrl =
    resolveMediaUrl(data?.profilePhotoUrl) ||
    resolveMediaUrl(data?.photos?.[0]?.imageUrl) ||
    null;

  if (loading) {
    return (
      <div
        className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 px-6 text-center"
        style={themeInfo.cssVars}
      >
        <img src="/characters/panda-wave.gif" alt="" className="h-20 w-20 object-contain" />
        <p className="font-kawaii text-lg font-medium" style={{ color: 'var(--brand-primary)' }}>
          Wrapping Akanksha&apos;s surprise...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#fff7f4] px-6 text-center">
        <div className="keepsake-card max-w-md rounded-3xl p-10">
          <img src="/characters/cat-pout.gif" alt="" className="mx-auto mb-3 h-20 w-20 object-contain" />
          <h1 className="font-kawaii mb-2 text-2xl font-semibold text-[#342322]">
            Oops! Could not open
          </h1>
          <p className="mb-6 text-sm text-[#755b59]">
            {error || 'Please verify that the backend server is running.'}
          </p>
          <button
            type="button"
            onClick={loadData}
            className="kawaii-btn min-h-11 cursor-pointer rounded-full bg-[#c44569] px-6 py-2.5 font-kawaii text-xs font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const usePhoneLock = data?.lock?.enabled !== false && data?.lock?.hasPin !== false;
  const showWelcomeGate = !opened && (usePhoneLock || sections.welcome !== false);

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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#c44569] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <ConfettiCanvas burstKey={confettiBurstKey} colors={themeInfo.confettiColors} />
      <CuteTapHearts />
      {!showWelcomeGate && ambientEffect !== 'none' && (
        <div className="opacity-50">
          <AmbientEffectsOverlay effect={ambientEffect} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {showWelcomeGate ? (
          usePhoneLock ? (
            <PhoneLockScreen
              key="phone-lock-screen"
              personName={data.personName}
              coverImageUrl={coverImageUrl}
              lock={data.lock}
              onUnlocked={handleOpenSurprise}
            />
          ) : (
            <WelcomeScreen
              key="welcome-screen"
              personName={data.personName}
              birthdayDate={data.birthdayDate}
              coverImageUrl={coverImageUrl}
              welcome={data.welcome}
              stickerUrl={getStickerUrl('welcome')}
              showBearGifs={showBearGifs}
              animationPreset={animationPreset}
              onOpen={handleOpenSurprise}
            />
          )
        ) : (
          <div key="main-celebration" className="relative z-20">
            <EditorialMasthead
              personName={data.personName}
              birthdayDate={data.birthdayDate}
              sections={sections}
            />

            {sections.hero !== false && (
              <HeroSection
                data={data}
                stickerUrl={showBearGifs ? '/characters/trio-party.gif' : getStickerUrl('hero')}
                showBearGifs={showBearGifs}
                animationPreset={animationPreset}
              />
            )}

            <main id="main-content">
              {sections.gallery !== false && (
                <PhotoStoriesSection photos={data.photos} personName={data.personName} />
              )}

              {sections.countdown !== false && (
                <CountdownSection
                  birthdayDate={data.birthdayDate}
                  timezone={data.timezone}
                  personName={data.personName}
                />
              )}

              <CuteMeterSection
                personName={data.personName}
                onMaxBurst={triggerConfetti}
              />

              <MysteryGiftsSection
                giftBoxes={data.giftBoxes}
                onUnbox={triggerConfetti}
              />

              <TreatWheelSection
                wheelPrizes={data.wheelPrizes}
                onWin={triggerConfetti}
              />

              <OpenWhenSection openWhen={data.openWhen} />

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

              <BirthdayCardMaker
                photos={data.photos}
                profilePhotoUrl={data.profilePhotoUrl}
                personName={data.personName}
                onDownloaded={triggerConfetti}
              />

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

            {sections.footer !== false && (
              <FooterSection
                footer={data.footer}
                onReplayLock={() => {
                  setOpened(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            <PocketBuddy personName={data.personName} />
            <MobileBottomDock sections={sections} />
          </div>
        )}
      </AnimatePresence>

      <MusicPlayer music={data.music} autoStartSignal={musicStartSignal} />
    </div>
  );
}
