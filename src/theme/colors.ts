export const colors = {
  primary: '#4F46E5',
  primaryLight: '#EEF2FF',

  background: '#FFFFFF',
  surface: '#F8FAFC',

  text: '#111827',
  textSecondary: '#6B7280',

  border: '#E5E7EB',
  error: '#DC2626',
  success: '#16A34A',
};

export type SplashColorTheme = {
  background: string;
  archBackground: string;
  archBorder: string;
  archInnerBorder: string;
  archGlow: string;
  archAccent: string;
  archDivider: string;
  title: string;
  tagline: string;
  description: string;
  primaryButtonBg: string;
  primaryButtonText: string;
  secondaryButtonBg: string;
  secondaryButtonBorder: string;
  secondaryButtonText: string;
};

export const splashColors: Record<'light' | 'dark', SplashColorTheme> = {
  dark: {
    background: '#18221C',
    archBackground: '#283B32',
    archBorder: '#3E5549',
    archInnerBorder: 'rgba(176, 152, 114, 0.45)',
    archGlow: 'rgba(255, 255, 255, 0.04)',
    archAccent: '#D5B08B',
    archDivider: 'rgba(203, 177, 139, 0.35)',
    title: '#ADC2AE',
    tagline: '#C6926C',
    description: '#A9B6AA',
    primaryButtonBg: '#B4C8B4',
    primaryButtonText: '#18221C',
    secondaryButtonBg: '#202D26',
    secondaryButtonBorder: '#324239',
    secondaryButtonText: '#B4C8B4',
  },
  light: {
    background: '#F6F3EC',
    archBackground: '#23372E',
    archBorder: '#2D4439',
    archInnerBorder: 'rgba(176, 152, 114, 0.45)',
    archGlow: 'rgba(255, 255, 255, 0.04)',
    archAccent: '#D5B08B',
    archDivider: 'rgba(203, 177, 139, 0.35)',
    title: '#1F3229',
    tagline: '#9E6342',
    description: '#6C726C',
    primaryButtonBg: '#24362D',
    primaryButtonText: '#FFFFFF',
    secondaryButtonBg: '#FDFCF9',
    secondaryButtonBorder: '#E2DFD7',
    secondaryButtonText: '#24362D',
  },
};
