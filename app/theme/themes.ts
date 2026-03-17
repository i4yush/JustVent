export type ThemeId = 'orchid' | 'angelic' | 'motion' | 'forest';

export type ThemeConfig = {
  id: ThemeId;
  name: string;
  emoji: string;
  
  // backgrounds
  backgroundColors: string[];
  backgroundImage?: any;
  glowOrbs: { color: string, position: 'top-right' | 'bottom-left', size: number }[];
  
  // surfaces
  glassBg: string;
  glassBorder: string;
  glassBlur: number;
  
  // header
  headerBg: string;
  headerBorder: string;
  
  // accents
  accentPrimary: string;
  accentSecondary: string;
  accentGlow: string;
  
  // text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  
  // message bubbles
  userBubbleColors: string[];
  userBubbleText: string;
  botBubbleBg: string;
  botBubbleBorder: string;
  botBubbleText: string;
  
  // input
  inputBg: string;
  inputBorder: string;
  inputFocusBorder: string;
  inputBarBg: string;
  
  // send button
  sendButtonColors: string[];
  sendButtonGlow: string;
  
  // emotion badge
  badgeBg: string;
  badgeBorder: string;
  
  // typing indicator
  typingDotColor: string;
  
  // empty state
  emptyStateCircleBg: string;
  emptyStateCircleBorder: string;
  
  // font style
  fontStyle: 'modern' | 'serif' | 'minimal' | 'atmospheric';
};

export const ANGELIC: ThemeConfig = {
  id: 'angelic',
  name: 'Angelic Glass',
  emoji: '✨',
  backgroundColors: ['#8B5CF6', '#A78BFA'], // Exact hexes
  backgroundImage: require('../assets/images/themes/bg-angelic.png'),
  glowOrbs: [
    { color: 'rgba(139, 92, 246, 0.5)', position: 'top-right', size: 350 },
    { color: 'rgba(139, 92, 246, 0.4)', position: 'bottom-left', size: 450 }
  ],
  glassBg: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.15)',
  glassBlur: 2, // From 'xs': '2px'
  headerBg: 'rgba(255, 255, 255, 0.08)', 
  headerBorder: 'rgba(255, 255, 255, 0.12)',
  accentPrimary: '#A78BFA',
  accentSecondary: '#8B5CF6',
  accentGlow: 'rgba(139, 92, 246, 0.4)',
  textPrimary: '#FFFFFF', // From 'text-white'
  textSecondary: 'rgba(255, 255, 255, 0.5)',
  textMuted: 'rgba(255, 255, 255, 0.2)',
  userBubbleColors: ['rgba(139, 92, 246, 0.5)', 'rgba(139, 92, 246, 0.4)'],
  userBubbleText: '#FFFFFF',
  botBubbleBg: 'rgba(255, 255, 255, 0.12)',
  botBubbleBorder: 'rgba(255, 255, 255, 0.15)',
  botBubbleText: '#FFFFFF',
  inputBg: 'rgba(255, 255, 255, 0.08)',
  inputBorder: 'rgba(255, 255, 255, 0.15)',
  inputFocusBorder: '#A78BFA',
  inputBarBg: 'rgba(255, 255, 255, 0.08)',
  sendButtonColors: ['#A78BFA', '#8B5CF6'],
  sendButtonGlow: 'rgba(139, 92, 246, 0.4)',
  badgeBg: 'rgba(255, 255, 255, 0.08)',
  badgeBorder: 'rgba(255, 255, 255, 0.15)',
  typingDotColor: '#A78BFA',
  emptyStateCircleBg: 'rgba(255, 255, 255, 0.08)',
  emptyStateCircleBorder: 'rgba(255, 255, 255, 0.15)',
  fontStyle: 'modern'
};

export const MOTION: ThemeConfig = {
  id: 'motion',
  name: 'Motion Glass',
  emoji: '⚡',
  backgroundColors: ['#fff', '#fff'], // Exact hex
  backgroundImage: require('../assets/images/themes/bg-motion.png'),
  glowOrbs: [
    { color: 'rgba(0, 0, 0, 0.25)', position: 'top-right', size: 400 },
    { color: 'rgba(255, 255, 255, 0.05)', position: 'bottom-left', size: 300 }
  ],
  glassBg: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.15)',
  glassBlur: 10,
  headerBg: 'rgba(255, 255, 255, 0.08)',
  headerBorder: 'rgba(255, 255, 255, 0.12)',
  accentPrimary: '#fff',
  accentSecondary: 'rgba(255, 255, 255, 0.2)',
  accentGlow: 'rgba(255, 255, 255, 0.15)',
  textPrimary: '#fff', // From 'text-white'
  textSecondary: 'rgba(255, 255, 255, 0.15)',
  textMuted: 'rgba(255, 255, 255, 0.1)',
  userBubbleColors: ['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.15)'],
  userBubbleText: '#fff',
  botBubbleBg: 'rgba(255, 255, 255, 0.05)',
  botBubbleBorder: 'rgba(255, 255, 255, 0.1)',
  botBubbleText: '#fff',
  inputBg: 'rgba(255, 255, 255, 0.08)',
  inputBorder: 'rgba(255, 255, 255, 0.15)',
  inputFocusBorder: '#fff',
  inputBarBg: 'rgba(255, 255, 255, 0.05)',
  sendButtonColors: ['#fff', 'rgba(255, 255, 255, 0.2)'],
  sendButtonGlow: 'rgba(255, 255, 255, 0.15)',
  badgeBg: 'rgba(255, 255, 255, 0.08)',
  badgeBorder: 'rgba(255, 255, 255, 0.15)',
  typingDotColor: '#fff',
  emptyStateCircleBg: 'rgba(255, 255, 255, 0.05)',
  emptyStateCircleBorder: 'rgba(255, 255, 255, 0.1)',
  fontStyle: 'minimal'
};

export const FOREST: ThemeConfig = {
  id: 'forest',
  name: 'Misty Forest',
  emoji: '🌿',
  backgroundColors: ['rgba(15, 20, 25, 0.4)', 'rgba(0, 0, 0, 0.5)'], // No hexes in stitch file, only RGBA
  backgroundImage: require('../assets/images/themes/bg-forest.png'),
  glowOrbs: [
    { color: 'rgba(255, 255, 255, 0.08)', position: 'top-right', size: 380 },
    { color: 'rgba(255, 255, 255, 0.1)', position: 'bottom-left', size: 420 }
  ],
  glassBg: 'rgba(15, 20, 25, 0.4)', // Exact TW config 'glass-dark'
  glassBorder: 'rgba(255, 255, 255, 0.08)', // Exact TW config 'glass-light'
  glassBlur: 40, // Exact TW config '2xl': '40px'
  headerBg: 'rgba(15, 20, 25, 0.4)',
  headerBorder: 'rgba(255, 255, 255, 0.08)',
  accentPrimary: 'rgba(255, 255, 255, 0.1)', 
  accentSecondary: 'rgba(255, 255, 255, 0.08)',
  accentGlow: 'rgba(255, 255, 255, 0.1)',
  textPrimary: '#FFFFFF', // From 'text-white'
  textSecondary: 'rgba(255, 255, 255, 0.1)',
  textMuted: 'rgba(0, 0, 0, 0.2)',
  userBubbleColors: ['rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0.2)'],
  userBubbleText: '#FFFFFF',
  botBubbleBg: 'rgba(15, 20, 25, 0.4)',
  botBubbleBorder: 'rgba(255, 255, 255, 0.08)',
  botBubbleText: '#FFFFFF',
  inputBg: 'rgba(15, 20, 25, 0.4)',
  inputBorder: 'rgba(255, 255, 255, 0.08)',
  inputFocusBorder: 'rgba(255, 255, 255, 0.1)',
  inputBarBg: 'rgba(0, 0, 0, 0.5)',
  sendButtonColors: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.08)'],
  sendButtonGlow: 'rgba(255, 255, 255, 0.1)',
  badgeBg: 'rgba(15, 20, 25, 0.4)',
  badgeBorder: 'rgba(255, 255, 255, 0.08)',
  typingDotColor: '#FFFFFF',
  emptyStateCircleBg: 'rgba(15, 20, 25, 0.4)',
  emptyStateCircleBorder: 'rgba(255, 255, 255, 0.08)',
  fontStyle: 'atmospheric'
};

export const ORCHID: ThemeConfig = {
  id: 'orchid',
  name: 'Minimalist Orchid',
  emoji: '🌸',
  backgroundColors: ['#1a1512', '#1a1512'], // Exact hex
  backgroundImage: require('../assets/images/themes/bg-orchid.png'),
  glowOrbs: [
    { color: 'rgba(245, 241, 232, 0.2)', position: 'top-right', size: 300 },
    { color: 'rgba(255, 255, 255, 0.05)', position: 'bottom-left', size: 400 }
  ],
  glassBg: 'rgba(245, 241, 232, 0.2)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  glassBlur: 20,
  headerBg: 'rgba(255, 255, 255, 0.03)',
  headerBorder: 'rgba(255, 255, 255, 0.08)',
  accentPrimary: '#f5f1e8', // Exact hex
  accentSecondary: 'rgba(255, 255, 255, 0.2)',
  accentGlow: 'rgba(255, 255, 255, 0.15)',
  textPrimary: '#f5f1e8',
  textSecondary: 'rgba(255, 255, 255, 0.4)',
  textMuted: 'rgba(255, 255, 255, 0.2)',
  userBubbleColors: ['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.08)'],
  userBubbleText: '#1a1512', // Dark text on light bubbles
  botBubbleBg: 'rgba(255, 255, 255, 0.03)',
  botBubbleBorder: 'rgba(255, 255, 255, 0.05)',
  botBubbleText: '#f5f1e8',
  inputBg: 'rgba(255, 255, 255, 0.03)',
  inputBorder: 'rgba(255, 255, 255, 0.08)',
  inputFocusBorder: '#f5f1e8',
  inputBarBg: 'rgba(255, 255, 255, 0.03)',
  sendButtonColors: ['#f5f1e8', 'rgba(255, 255, 255, 0.4)'],
  sendButtonGlow: 'rgba(245, 241, 232, 0.2)',
  badgeBg: 'rgba(255, 255, 255, 0.03)',
  badgeBorder: 'rgba(255, 255, 255, 0.05)',
  typingDotColor: '#f5f1e8',
  emptyStateCircleBg: 'rgba(245, 241, 232, 0.2)',
  emptyStateCircleBorder: 'rgba(255, 255, 255, 0.08)',
  fontStyle: 'serif'
};

export const allThemes = [ORCHID, ANGELIC, MOTION, FOREST];

export const getThemeFonts = (fontStyle: ThemeConfig['fontStyle']) => {
  switch (fontStyle) {
    case 'modern': return { heading: 'Sora_600SemiBold', body: 'DMSans_400Regular' };
    case 'serif': return { heading: 'Georgia', body: 'DMSans_400Regular' };
    case 'minimal': return { heading: 'DMSans_400Regular', body: 'DMSans_300Light' };
    case 'atmospheric': return { heading: 'Sora_600SemiBold', body: 'DMSans_400Regular_Italic' };
    default: return { heading: 'Sora_600SemiBold', body: 'DMSans_400Regular' };
  }
};
