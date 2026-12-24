export const ANIMATION_PRESETS = {
  'kawaii-bounce': {
    label: 'Kawaii Bounce',
    description: 'Playful springy pops and cute sticker wiggle',
    cardTransition: { type: 'spring', stiffness: 260, damping: 18 },
    stickerAnimate: { y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] },
    stickerTransition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
  },
  'gentle-dream': {
    label: 'Gentle Dream',
    description: 'Soft slow fades and calm floating motion',
    cardTransition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
    stickerAnimate: { y: [0, -4, 0] },
    stickerTransition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
  },
  'party-sparkle': {
    label: 'Party Sparkle',
    description: 'Energetic celebration hops and lively rhythm',
    cardTransition: { type: 'spring', stiffness: 340, damping: 14 },
    stickerAnimate: { y: [0, -9, 0], scale: [1, 1.04, 1] },
    stickerTransition: { duration: 2.1, repeat: Infinity, ease: 'easeInOut' },
  },
  'minimal-calm': {
    label: 'Minimal Calm',
    description: 'Clean subtle reveals with stationary stickers',
    cardTransition: { duration: 0.35, ease: 'easeOut' },
    stickerAnimate: undefined,
    stickerTransition: undefined,
  },
};

export function getAnimationPreset(presetKey) {
  return ANIMATION_PRESETS[presetKey] || ANIMATION_PRESETS['kawaii-bounce'];
}
