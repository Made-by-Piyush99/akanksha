import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const THEME_PRESETS = {
  'pastel-rose': {
    label: 'Kawaii Berry Scrapbook',
    description: 'Milky blush paper, berry rose, butter yellow & mint stickers',
    primaryColor: '#c44569',
    backgroundColor: '#fff7f4',
    surfaceColor: '#fffdfc',
    softColor: 'rgba(196, 69, 105, 0.1)',
    borderColor: 'rgba(52, 35, 34, 0.11)',
    borderAccent: 'rgba(196, 69, 105, 0.28)',
    inkColor: '#342322',
    mutedColor: '#755b59',
    confettiColors: ['#c44569', '#f4a2b8', '#f6d17a', '#9fd9c2', '#cbb3eb'],
  },
  'golden-hour': {
    label: 'Honey Butter Diary',
    description: 'Warm alabaster sheet, honey ochre & charcoal ink',
    primaryColor: '#a85a26',
    backgroundColor: '#fbf7f0',
    surfaceColor: '#fffdf9',
    softColor: 'rgba(168, 90, 38, 0.09)',
    borderColor: 'rgba(45, 34, 25, 0.13)',
    borderAccent: 'rgba(168, 90, 38, 0.26)',
    inkColor: '#241c15',
    mutedColor: '#695749',
    confettiColors: ['#a85a26', '#f2c15d', '#e89074', '#9ec2b0', '#f4d9a6'],
  },
  'lavender-dream': {
    label: 'Cloud Lavender',
    description: 'Dreamy pearl lavender paper & soft berry plum',
    primaryColor: '#7a5197',
    backgroundColor: '#f8f4fc',
    surfaceColor: '#fffefe',
    softColor: 'rgba(122, 81, 151, 0.1)',
    borderColor: 'rgba(40, 30, 52, 0.12)',
    borderAccent: 'rgba(122, 81, 151, 0.26)',
    inkColor: '#241c2e',
    mutedColor: '#615370',
    confettiColors: ['#7a5197', '#cfa7e6', '#f4a2b8', '#f6d17a', '#9ad4c4'],
  },
  'mint-confetti': {
    label: 'Matcha Mint Picnic',
    description: 'Fresh cream paper, matcha mint & warm strawberry',
    primaryColor: '#2f6f5e',
    backgroundColor: '#f3f9f6',
    surfaceColor: '#fcfefd',
    softColor: 'rgba(47, 111, 94, 0.1)',
    borderColor: 'rgba(29, 45, 40, 0.13)',
    borderAccent: 'rgba(47, 111, 94, 0.26)',
    inkColor: '#182420',
    mutedColor: '#4e615a',
    confettiColors: ['#2f6f5e', '#f4a2b8', '#f6d17a', '#96cbb7', '#dfd2f2'],
  },
};

function hexToRgb(hex) {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return { r: 196, g: 69, b: 105 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function getLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const normalize = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * normalize(r) + 0.7152 * normalize(g) + 0.0722 * normalize(b);
}

export function getThemeStyles(theme) {
  const preset = THEME_PRESETS[theme?.celebrationTheme] || THEME_PRESETS['pastel-rose'];
  const legacyPrimaries = ['#e06d78', '#9b2c35', '#b23a52'];
  const legacyBgs = ['#fdf8f5', '#f9f5ef', '#fbf6f1'];

  const isLegacyPrimary = legacyPrimaries.includes((theme?.primaryColor || '').toLowerCase());
  const isLegacyBg = legacyBgs.includes((theme?.backgroundColor || '').toLowerCase());

  const primary = !theme?.primaryColor || isLegacyPrimary ? preset.primaryColor : theme.primaryColor;
  const bg = !theme?.backgroundColor || isLegacyBg ? preset.backgroundColor : theme.backgroundColor;

  const bgLum = getLuminance(bg);
  const isDarkBg = bgLum < 0.35;
  const primaryLum = getLuminance(primary);
  const onPrimary = primaryLum > 0.55 ? '#342322' : '#fffaf8';
  const { r, g, b } = hexToRgb(primary);

  return {
    preset,
    confettiColors: preset.confettiColors,
    cssVars: {
      '--brand-primary': primary,
      '--brand-on-primary': onPrimary,
      '--brand-bg': bg,
      '--brand-surface': isDarkBg ? 'rgba(255,255,255,0.06)' : preset.surfaceColor,
      '--brand-ink': isDarkBg ? '#f7f3ee' : preset.inkColor,
      '--brand-muted': isDarkBg ? '#cbbeb8' : preset.mutedColor,
      '--brand-soft': `rgba(${r}, ${g}, ${b}, ${isDarkBg ? 0.22 : 0.1})`,
      '--brand-border': isDarkBg ? 'rgba(247, 243, 238, 0.18)' : preset.borderColor,
      '--brand-border-accent': isDarkBg ? `rgba(${r}, ${g}, ${b}, 0.45)` : preset.borderAccent,
    },
  };
}
