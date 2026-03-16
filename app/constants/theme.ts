// Design Token Constants for JustVent Glass UI

export const COLORS = {
  // Core backgrounds
  deepBackground: '#0D0D1A',
  glassSurface: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.15)',
  glassBorderSubtle: 'rgba(255,255,255,0.12)',

  // Accent
  accent: '#5B8DEF',
  accentGlow: 'rgba(91,141,239,0.4)',
  accentLight: '#5B8DEF',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.55)',
  textBody: 'rgba(255,255,255,0.9)',
  textMuted: 'rgba(255,255,255,0.35)',
  textEmphasis: 'rgba(255,255,255,0.85)',
  textSubtle: 'rgba(255,255,255,0.4)',
  textSoft: 'rgba(255,255,255,0.8)',
};

export const EMOTION_GRADIENTS: Record<string, [string, string]> = {
  sadness:  ['#0D1B2A', '#1A3A5C'],
  joy:      ['#1A1500', '#3D3000'],
  anger:    ['#1A0000', '#3D0A0A'],
  anxiety:  ['#120A1A', '#2A1040'],
  surprise: ['#001A0D', '#0A3D20'],
  neutral:  ['#0D0D1A', '#1A1A2E'],
};

export const EMOTION_DOT_COLORS: Record<string, string> = {
  sadness:  '#4A9EDA',
  joy:      '#F5C842',
  anger:    '#E85454',
  anxiety:  '#B06CE8',
  surprise: '#42D98A',
  neutral:  '#8888AA',
};

export const EMOTION_EMOJIS: Record<string, string> = {
  sadness:  '💙',
  joy:      '🌟',
  anger:    '🔥',
  anxiety:  '🌀',
  surprise: '😲',
  neutral:  '🤍',
};

export const TYPOGRAPHY = {
  headerTitle: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: 1.5,
  },
  headerSubtitle: {
    fontSize: 13,
    letterSpacing: 0.5,
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
  },
  badge: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
  },
  emptySubtitle: {
    fontSize: 14,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const BORDER_RADIUS = {
  sm: 6,
  md: 20,
  lg: 22,
  xl: 28,
  pill: 30,
  full: 999,
};

export const SHADOWS = {
  glass: '0 4px 24px rgba(0,0,0,0.2)',
  bubble: '0 2px 16px rgba(0,0,0,0.3)',
  userBubble: '0 4px 20px rgba(91,141,239,0.4)',
  inputDock: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)',
  sendGlow: '0 0 20px rgba(91,141,239,0.6)',
  dotGlow: '0 0 8px rgba(91,141,239,0.5)',
  emptyOrb: '0 0 60px rgba(91,141,239,0.2)',
  headerGlow: '0 0 20px rgba(91,141,239,0.8)',
};
