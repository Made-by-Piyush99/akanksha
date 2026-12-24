import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const THEME_PRESETS = {
  'pastel-rose': {
    label: 'Pastel Rose',
    description: 'Warm blush, ivory paper & soft rose accents',
    primaryColor: '#e06d78',
    backgroundColor: '#fdf8f5',
    surfaceColor: '#ffffff',
    softColor: '#fae9eb',
    borderColor: '#edd7d9',
    inkColor: '#2b2124',
    mutedColor: '#6c5a5f',
    confettiColors: ['#e06d78', '#f4a261', '#f6bd60', '#f5cac3', '#84a59d'],
  },
  'golden-hour': {
    label: 'Golden Hour',
    description: 'Sunlit apricot, warm cream & honey gold',
    primaryColor: '#d97742',
    backgroundColor: '#fffaf3',
    surfaceColor: '#ffffff',
    softColor: '#fdf0df',
    borderColor: '#f1dcc2',
    inkColor: '#2d2219',
    mutedColor: '#725d4c',
    confettiColors: ['#d97742', '#f4b942', '#e76f51', '#e9c46a', '#f2cc8f'],
  },
  'lavender-dream': {
    label: 'Lavender Dream',
    description: 'Soft lilac mist, pearl white & plum ink',
    primaryColor: '#8b6bb7',
    backgroundColor: '#faf7fd',
    surfaceColor: '#ffffff',
    softColor: '#efe8f9',
    borderColor: '#e0d3f2',
    inkColor: '#251e30',
    mutedColor: '#635677',
    confettiColors: ['#8b6bb7', '#c77dff', '#f4a261', '#ffafcc', '#a2d2ff'],
  },
  'mint-confetti': {
    label: 'Mint Confetti',
    description: 'Fresh sage pastel, alabaster & coral sparks',
    primaryColor: '#3f9c82',
    backgroundColor: '#f5fbf9',
    surfaceColor: '#ffffff',
    softColor: '#e2f4ee',
    borderColor: '#cce6dd',
    inkColor: '#1d2d28',
    mutedColor: '#526c64',
    confettiColors: ['#3f9c82', '#f4a261', '#e76f51', '#8ecae6', '#ffd166'],
  },
};

function hexToRgb(hex) {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return { r: 224, g: 109, b: 120 };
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
  const primary = theme?.primaryColor || preset.primaryColor;
  const bg = theme?.backgroundColor || preset.backgroundColor;
  const bgLum = getLuminance(bg);
  const isDarkBg = bgLum < 0.35;
  const primaryLum = getLuminance(primary);
  const onPrimary = primaryLum > 0.5 ? '#1f191a' : '#ffffff';
  const { r, g, b } = hexToRgb(primary);

  return {
    preset,
    confettiColors: preset.confettiColors,
    cssVars: {
      '--brand-primary': primary,
      '--brand-on-primary': onPrimary,
      '--brand-bg': bg,
      '--brand-surface': isDarkBg ? 'rgba(255,255,255,0.08)' : preset.surfaceColor,
      '--brand-ink': isDarkBg ? '#f9f5f6' : preset.inkColor,
      '--brand-muted': isDarkBg ? '#d4c8cc' : preset.mutedColor,
      '--brand-soft': `rgba(${r}, ${g}, ${b}, ${isDarkBg ? 0.2 : 0.12})`,
      '--brand-border': `rgba(${r}, ${g}, ${b}, ${isDarkBg ? 0.35 : 0.22})`,
    },
  };
}
