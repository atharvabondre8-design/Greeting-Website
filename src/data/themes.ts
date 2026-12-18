import { ThemeConfig, ParticleEffectType } from '../types';

export const AVAILABLE_FONTS = {
  display: [
    'Great Vibes',
    'Dancing Script',
    'Playfair Display',
    'Cormorant Garamond',
    'Outfit',
    'Plus Jakarta Sans'
  ],
  serif: ['Playfair Display', 'Lora', 'Cormorant Garamond', 'Plus Jakarta Sans'],
  body: ['Plus Jakarta Sans', 'DM Sans', 'Outfit', 'Lora']
} as const;

export const BUILT_IN_THEMES: ThemeConfig[] = [
  {
    id: 'romantic-pink',
    name: 'Romantic Pink',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#2a0813',
    gradientFrom: '#2a0813',
    gradientVia: '#6b0f2b',
    gradientTo: '#1e0722',
    gradientAngle: 135,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.45,
    textColor: '#fff1f2',
    mutedTextColor: '#fecdd3',
    accentColor: '#fbbf24',
    secondaryAccentColor: '#fb7185',
    buttonBgColor: '#e11d48',
    buttonBgToColor: '#f59e0b',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#fff0f5',
    cardOpacity: 0.08,
    cardBorderColor: '#fda4af',
    cardStyle: 'glass',
    borderRadius: 20,
    displayFont: 'Great Vibes',
    serifFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    animationStyle: 'float',
    particleEffect: 'hearts',
    cursorTrailEnabled: true,
    decorativeIcon: 'heart'
  },
  {
    id: 'midnight-love',
    name: 'Midnight Love',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#090d1a',
    gradientFrom: '#050814',
    gradientVia: '#17153b',
    gradientTo: '#2e1036',
    gradientAngle: 145,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.55,
    textColor: '#f8fafc',
    mutedTextColor: '#cbd5e1',
    accentColor: '#f472b6',
    secondaryAccentColor: '#fcd34d',
    buttonBgColor: '#be185d',
    buttonBgToColor: '#6366f1',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#ffffff',
    cardOpacity: 0.07,
    cardBorderColor: '#94a3b8',
    cardStyle: 'glass',
    borderRadius: 18,
    displayFont: 'Cormorant Garamond',
    serifFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    animationStyle: 'pulse',
    particleEffect: 'stars',
    cursorTrailEnabled: true,
    decorativeIcon: 'star'
  },
  {
    id: 'lavender-dreams',
    name: 'Lavender Dreams',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#1e1030',
    gradientFrom: '#1f1035',
    gradientVia: '#4c1d95',
    gradientTo: '#311042',
    gradientAngle: 140,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.45,
    textColor: '#faf5ff',
    mutedTextColor: '#ddd6fe',
    accentColor: '#f9a8d4',
    secondaryAccentColor: '#c4b5fd',
    buttonBgColor: '#7c3aed',
    buttonBgToColor: '#ec4899',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#f5f3ff',
    cardOpacity: 0.1,
    cardBorderColor: '#c4b5fd',
    cardStyle: 'glass',
    borderRadius: 22,
    displayFont: 'Dancing Script',
    serifFont: 'Lora',
    bodyFont: 'DM Sans',
    animationStyle: 'float',
    particleEffect: 'sparkles',
    cursorTrailEnabled: true,
    decorativeIcon: 'sparkles'
  },
  {
    id: 'elegant-rose-gold',
    name: 'Elegant Rose Gold',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#1c1214',
    gradientFrom: '#1a1012',
    gradientVia: '#432329',
    gradientTo: '#241418',
    gradientAngle: 135,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.5,
    textColor: '#fdf2f4',
    mutedTextColor: '#e7c6c9',
    accentColor: '#f3c6a5',
    secondaryAccentColor: '#e29587',
    buttonBgColor: '#b76e79',
    buttonBgToColor: '#e2a384',
    buttonTextColor: '#ffffff',
    buttonStyle: 'rounded',
    cardBgColor: '#fff5f2',
    cardOpacity: 0.08,
    cardBorderColor: '#f3c6a5',
    cardStyle: 'glass',
    borderRadius: 16,
    displayFont: 'Playfair Display',
    serifFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    animationStyle: 'crisp',
    particleEffect: 'sparkles',
    cursorTrailEnabled: false,
    decorativeIcon: 'crown'
  },
  {
    id: 'minimal-white',
    name: 'Minimal White',
    isLight: true,
    backgroundType: 'solid',
    backgroundColor: '#fafafa',
    gradientFrom: '#ffffff',
    gradientVia: '#f8fafc',
    gradientTo: '#f1f5f9',
    gradientAngle: 180,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.2,
    textColor: '#0f172a',
    mutedTextColor: '#475569',
    accentColor: '#be123c',
    secondaryAccentColor: '#0f172a',
    buttonBgColor: '#0f172a',
    buttonBgToColor: '#334155',
    buttonTextColor: '#ffffff',
    buttonStyle: 'rounded',
    cardBgColor: '#ffffff',
    cardOpacity: 0.94,
    cardBorderColor: '#cbd5e1',
    cardStyle: 'editorial',
    borderRadius: 12,
    displayFont: 'Playfair Display',
    serifFont: 'Lora',
    bodyFont: 'Plus Jakarta Sans',
    animationStyle: 'crisp',
    particleEffect: 'none',
    cursorTrailEnabled: false,
    decorativeIcon: 'sparkles'
  },
  {
    id: 'dreamy-purple',
    name: 'Dreamy Purple',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#160926',
    gradientFrom: '#130720',
    gradientVia: '#3b0764',
    gradientTo: '#581c87',
    gradientAngle: 150,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.45,
    textColor: '#f3e8ff',
    mutedTextColor: '#d8b4fe',
    accentColor: '#fde047',
    secondaryAccentColor: '#f0abfc',
    buttonBgColor: '#9333ea',
    buttonBgToColor: '#db2777',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#faf5ff',
    cardOpacity: 0.09,
    cardBorderColor: '#d8b4fe',
    cardStyle: 'glass',
    borderRadius: 24,
    displayFont: 'Great Vibes',
    serifFont: 'Playfair Display',
    bodyFont: 'Outfit',
    animationStyle: 'float',
    particleEffect: 'stars',
    cursorTrailEnabled: true,
    decorativeIcon: 'star'
  },
  {
    id: 'vintage-memories',
    name: 'Vintage Memories',
    isLight: true,
    backgroundType: 'gradient',
    backgroundColor: '#f5efe6',
    gradientFrom: '#f7f1e5',
    gradientVia: '#efe4d2',
    gradientTo: '#e8d8c3',
    gradientAngle: 160,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.25,
    textColor: '#2c1e16',
    mutedTextColor: '#6b4f3d',
    accentColor: '#9f3a2e',
    secondaryAccentColor: '#b47b44',
    buttonBgColor: '#7c3f2c',
    buttonBgToColor: '#a15c38',
    buttonTextColor: '#fffaf0',
    buttonStyle: 'rounded',
    cardBgColor: '#fffbf2',
    cardOpacity: 0.88,
    cardBorderColor: '#d4bfa6',
    cardStyle: 'solid',
    borderRadius: 10,
    displayFont: 'Cormorant Garamond',
    serifFont: 'Lora',
    bodyFont: 'Lora',
    animationStyle: 'crisp',
    particleEffect: 'petals',
    cursorTrailEnabled: false,
    decorativeIcon: 'flower'
  },
  {
    id: 'golden-celebration',
    name: 'Golden Celebration',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#120f08',
    gradientFrom: '#0f0c06',
    gradientVia: '#29200e',
    gradientTo: '#1a1308',
    gradientAngle: 135,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.5,
    textColor: '#fefce8',
    mutedTextColor: '#fde68a',
    accentColor: '#fbbf24',
    secondaryAccentColor: '#f59e0b',
    buttonBgColor: '#d97706',
    buttonBgToColor: '#f59e0b',
    buttonTextColor: '#1c1204',
    buttonStyle: 'rounded',
    cardBgColor: '#fffbeb',
    cardOpacity: 0.08,
    cardBorderColor: '#fbbf24',
    cardStyle: 'glass',
    borderRadius: 16,
    displayFont: 'Playfair Display',
    serifFont: 'Cormorant Garamond',
    bodyFont: 'Outfit',
    animationStyle: 'pulse',
    particleEffect: 'confetti',
    cursorTrailEnabled: false,
    decorativeIcon: 'crown'
  },
  {
    id: 'birthday-party',
    name: 'Birthday Party',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#1a1033',
    gradientFrom: '#1a1033',
    gradientVia: '#31105c',
    gradientTo: '#58124e',
    gradientAngle: 130,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.45,
    textColor: '#ffffff',
    mutedTextColor: '#f5d0fe',
    accentColor: '#fde047',
    secondaryAccentColor: '#38bdf8',
    buttonBgColor: '#ec4899',
    buttonBgToColor: '#f59e0b',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#ffffff',
    cardOpacity: 0.11,
    cardBorderColor: '#f472b6',
    cardStyle: 'glass',
    borderRadius: 22,
    displayFont: 'Outfit',
    serifFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    animationStyle: 'pulse',
    particleEffect: 'confetti',
    cursorTrailEnabled: true,
    decorativeIcon: 'cake'
  },
  {
    id: 'floral-garden',
    name: 'Floral Garden',
    isLight: true,
    backgroundType: 'gradient',
    backgroundColor: '#f2f7f2',
    gradientFrom: '#f4f8f4',
    gradientVia: '#fdf2f4',
    gradientTo: '#eef5ef',
    gradientAngle: 155,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.25,
    textColor: '#1a2e22',
    mutedTextColor: '#4b6355',
    accentColor: '#be185d',
    secondaryAccentColor: '#15803d',
    buttonBgColor: '#be185d',
    buttonBgToColor: '#e11d48',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#ffffff',
    cardOpacity: 0.88,
    cardBorderColor: '#bbf7d0',
    cardStyle: 'solid',
    borderRadius: 20,
    displayFont: 'Dancing Script',
    serifFont: 'Lora',
    bodyFont: 'DM Sans',
    animationStyle: 'float',
    particleEffect: 'flowers',
    cursorTrailEnabled: false,
    decorativeIcon: 'flower'
  },
  {
    id: 'celestial-night',
    name: 'Celestial Night',
    isLight: false,
    backgroundType: 'gradient',
    backgroundColor: '#050816',
    gradientFrom: '#040611',
    gradientVia: '#0f172a',
    gradientTo: '#1e1b4b',
    gradientAngle: 165,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.55,
    textColor: '#f1f5f9',
    mutedTextColor: '#94a3b8',
    accentColor: '#fde68a',
    secondaryAccentColor: '#7dd3fc',
    buttonBgColor: '#2563eb',
    buttonBgToColor: '#7c3aed',
    buttonTextColor: '#ffffff',
    buttonStyle: 'rounded',
    cardBgColor: '#e2e8f0',
    cardOpacity: 0.07,
    cardBorderColor: '#7dd3fc',
    cardStyle: 'glass',
    borderRadius: 16,
    displayFont: 'Cormorant Garamond',
    serifFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    animationStyle: 'float',
    particleEffect: 'stars',
    cursorTrailEnabled: false,
    decorativeIcon: 'star'
  },
  {
    id: 'pastel-aesthetic',
    name: 'Pastel Aesthetic',
    isLight: true,
    backgroundType: 'gradient',
    backgroundColor: '#fdf4f7',
    gradientFrom: '#fdf2f8',
    gradientVia: '#f5f3ff',
    gradientTo: '#eff6ff',
    gradientAngle: 135,
    backgroundImageUrl: '',
    backgroundVideoUrl: '',
    backgroundOverlayOpacity: 0.2,
    textColor: '#2e1f38',
    mutedTextColor: '#6d597a',
    accentColor: '#db2777',
    secondaryAccentColor: '#7c3aed',
    buttonBgColor: '#db2777',
    buttonBgToColor: '#8b5cf6',
    buttonTextColor: '#ffffff',
    buttonStyle: 'pill',
    cardBgColor: '#ffffff',
    cardOpacity: 0.86,
    cardBorderColor: '#f5d0fe',
    cardStyle: 'solid',
    borderRadius: 24,
    displayFont: 'Outfit',
    serifFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    animationStyle: 'float',
    particleEffect: 'sparkles',
    cursorTrailEnabled: true,
    decorativeIcon: 'sparkles'
  }
];

export interface ThemePackageJSON {
  format: 'celebrate-theme-v1';
  name: string;
  exportedAt: string;
  config: ThemeConfig;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
const ALLOWED_PARTICLES: ParticleEffectType[] = [
  'hearts',
  'petals',
  'flowers',
  'stars',
  'confetti',
  'sparkles',
  'none'
];
const ALLOWED_FONTS = new Set<string>([
  ...AVAILABLE_FONTS.display,
  ...AVAILABLE_FONTS.serif,
  ...AVAILABLE_FONTS.body
]);

export function isSafeMediaUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length > 2048) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

function sanitizeFont(val: unknown, fallback: string): string {
  if (typeof val === 'string' && ALLOWED_FONTS.has(val.trim())) {
    return val.trim();
  }
  return fallback;
}

export function validateAndParseThemePackage(rawJson: string): {
  valid: boolean;
  theme?: ThemeConfig;
  error?: string;
} {
  if (rawJson.length > 512 * 1024) {
    return { valid: false, error: 'Theme file exceeds 512 KB size limit.' };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { valid: false, error: 'Invalid JSON file format.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Theme file must be a structured JSON object.' };
  }

  // Reject any unexpected executable keys anywhere at top level
  const forbiddenKeys = ['__proto__', 'constructor', 'prototype', 'script', 'html', 'onLoad'];
  for (const key of forbiddenKeys) {
    if (Object.prototype.hasOwnProperty.call(parsed, key)) {
      return { valid: false, error: 'Theme package contains disallowed fields.' };
    }
  }

  const rawCfg = parsed.config && typeof parsed.config === 'object' ? parsed.config : parsed;
  const base = BUILT_IN_THEMES[0];

  const name =
    typeof (parsed.name || rawCfg.name) === 'string'
      ? String(parsed.name || rawCfg.name)
          .replace(/[<>]/g, '')
          .trim()
          .slice(0, 60)
      : 'Imported Theme';

  if (!name) {
    return { valid: false, error: 'Theme package must include a valid name.' };
  }

  const bgType = ['gradient', 'solid', 'image', 'video'].includes(rawCfg.backgroundType)
    ? (rawCfg.backgroundType as ThemeConfig['backgroundType'])
    : base.backgroundType;

  const buttonStyle = ['pill', 'rounded', 'sharp'].includes(rawCfg.buttonStyle)
    ? (rawCfg.buttonStyle as ThemeConfig['buttonStyle'])
    : base.buttonStyle;

  const cardStyle = ['glass', 'solid', 'outline', 'editorial'].includes(rawCfg.cardStyle)
    ? (rawCfg.cardStyle as ThemeConfig['cardStyle'])
    : base.cardStyle;

  const animationStyle = ['float', 'pulse', 'crisp'].includes(rawCfg.animationStyle)
    ? (rawCfg.animationStyle as ThemeConfig['animationStyle'])
    : base.animationStyle;

  const particleEffect = ALLOWED_PARTICLES.includes(rawCfg.particleEffect)
    ? (rawCfg.particleEffect as ParticleEffectType)
    : base.particleEffect;

  const decorativeIcon = ['heart', 'sparkles', 'flower', 'star', 'cake', 'crown'].includes(
    rawCfg.decorativeIcon
  )
    ? (rawCfg.decorativeIcon as ThemeConfig['decorativeIcon'])
    : base.decorativeIcon;

  const safeBgImage =
    typeof rawCfg.backgroundImageUrl === 'string' && isSafeMediaUrl(rawCfg.backgroundImageUrl)
      ? rawCfg.backgroundImageUrl.trim()
      : '';
  const safeBgVideo =
    typeof rawCfg.backgroundVideoUrl === 'string' && isSafeMediaUrl(rawCfg.backgroundVideoUrl)
      ? rawCfg.backgroundVideoUrl.trim()
      : '';

  const theme: ThemeConfig = {
    id: `custom_${Date.now()}`,
    name,
    isLight: Boolean(rawCfg.isLight),
    backgroundType: bgType,
    backgroundColor: sanitizeColor(rawCfg.backgroundColor, base.backgroundColor),
    gradientFrom: sanitizeColor(rawCfg.gradientFrom, base.gradientFrom),
    gradientVia: sanitizeColor(rawCfg.gradientVia, base.gradientVia),
    gradientTo: sanitizeColor(rawCfg.gradientTo, base.gradientTo),
    gradientAngle:
      typeof rawCfg.gradientAngle === 'number' && Number.isFinite(rawCfg.gradientAngle)
        ? Math.max(0, Math.min(360, Math.round(rawCfg.gradientAngle)))
        : 135,
    backgroundImageUrl: safeBgImage,
    backgroundVideoUrl: safeBgVideo,
    backgroundOverlayOpacity:
      typeof rawCfg.backgroundOverlayOpacity === 'number' &&
      Number.isFinite(rawCfg.backgroundOverlayOpacity)
        ? Math.max(0, Math.min(0.95, rawCfg.backgroundOverlayOpacity))
        : 0.45,
    textColor: sanitizeColor(rawCfg.textColor, base.textColor),
    mutedTextColor: sanitizeColor(rawCfg.mutedTextColor, base.mutedTextColor),
    accentColor: sanitizeColor(rawCfg.accentColor, base.accentColor),
    secondaryAccentColor: sanitizeColor(rawCfg.secondaryAccentColor, base.secondaryAccentColor),
    buttonBgColor: sanitizeColor(rawCfg.buttonBgColor, base.buttonBgColor),
    buttonBgToColor: sanitizeColor(rawCfg.buttonBgToColor, base.buttonBgToColor),
    buttonTextColor: sanitizeColor(rawCfg.buttonTextColor, base.buttonTextColor),
    buttonStyle,
    cardBgColor: sanitizeColor(rawCfg.cardBgColor, base.cardBgColor),
    cardOpacity:
      typeof rawCfg.cardOpacity === 'number' && Number.isFinite(rawCfg.cardOpacity)
        ? Math.max(0.04, Math.min(0.98, rawCfg.cardOpacity))
        : base.cardOpacity,
    cardBorderColor: sanitizeColor(rawCfg.cardBorderColor, base.cardBorderColor),
    cardStyle,
    borderRadius:
      typeof rawCfg.borderRadius === 'number' && Number.isFinite(rawCfg.borderRadius)
        ? Math.max(0, Math.min(32, Math.round(rawCfg.borderRadius)))
        : base.borderRadius,
    displayFont: sanitizeFont(rawCfg.displayFont, base.displayFont),
    serifFont: sanitizeFont(rawCfg.serifFont, base.serifFont),
    bodyFont: sanitizeFont(rawCfg.bodyFont, base.bodyFont),
    animationStyle,
    particleEffect,
    cursorTrailEnabled: Boolean(rawCfg.cursorTrailEnabled),
    decorativeIcon
  };

  return { valid: true, theme };
}

export function exportThemePackage(theme: ThemeConfig): ThemePackageJSON {
  return {
    format: 'celebrate-theme-v1',
    name: theme.name,
    exportedAt: new Date().toISOString(),
    config: theme
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(255, 255, 255, ${alpha})`;
}
