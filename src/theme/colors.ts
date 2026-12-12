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

export const authColors: Record<'light' | 'dark', AuthColorTheme> = {
  light: {
    background: '#F7F3EB',
    headerBorder: '#E8E1D5',
    iconButtonBg: '#FFFFFF',
    iconButtonBorder: '#E8E1D5',
    iconColor: '#204F3A',
    brandBadgeBg: '#ED841D',
    brandBadgeIcon: '#FFFFFF',
    brandTitle: '#204F3A',
    brandSubtitle: '#6F796E',
    cardBg: '#FFFFFF',
    cardBorder: '#E8E1D5',
    bannerBg: '#204F3A',
    bannerText: '#FFFFFF',
    bannerAccent: '#D99A75',
    eyebrow: '#ED841D',
    heading: '#204F3A',
    subtitle: '#6F796E',
    label: '#282C29',
    inputBg: '#FFFFFF',
    inputBorder: '#E8E1D5',
    inputText: '#282C29',
    placeholder: '#6F796E',
    primaryButtonBg: '#204F3A',
    primaryButtonText: '#FFFFFF',
    divider: '#E8E1D5',
    mutedText: '#6F796E',
    linkText: '#204F3A',
    demoText: '#204F3A',
    footnote: '#6F796E',
    error: '#DC2626',
    errorBg: '#FEF2F2',
  },
  dark: {
    background: '#171F1B',
    headerBorder: '#39473D',
    iconButtonBg: '#222D26',
    iconButtonBorder: '#39473D',
    iconColor: '#A8C5AE',
    brandBadgeBg: '#D99A75',
    brandBadgeIcon: '#171F1B',
    brandTitle: '#A8C5AE',
    brandSubtitle: '#B2B9AF',
    cardBg: '#222D26',
    cardBorder: '#39473D',
    bannerBg: '#1E2D24',
    bannerText: '#F1EEE6',
    bannerAccent: '#D99A75',
    eyebrow: '#D99A75',
    heading: '#F1EEE6',
    subtitle: '#B2B9AF',
    label: '#F1EEE6',
    inputBg: '#171F1B',
    inputBorder: '#39473D',
    inputText: '#F1EEE6',
    placeholder: '#B2B9AF',
    primaryButtonBg: '#A8C5AE',
    primaryButtonText: '#171F1B',
    divider: '#39473D',
    mutedText: '#B2B9AF',
    linkText: '#A8C5AE',
    demoText: '#A8C5AE',
    footnote: '#B2B9AF',
    error: '#F87171',
    errorBg: 'rgba(220, 38, 38, 0.14)',
  },
};

export type AuthColorTheme = {
  background: string;
  headerBorder: string;
  iconButtonBg: string;
  iconButtonBorder: string;
  iconColor: string;
  brandBadgeBg: string;
  brandBadgeIcon: string;
  brandTitle: string;
  brandSubtitle: string;
  cardBg: string;
  cardBorder: string;
  bannerBg: string;
  bannerText: string;
  bannerAccent: string;
  eyebrow: string;
  heading: string;
  subtitle: string;
  label: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  placeholder: string;
  primaryButtonBg: string;
  primaryButtonText: string;
  divider: string;
  mutedText: string;
  linkText: string;
  demoText: string;
  footnote: string;
  error: string;
  errorBg: string;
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
    background: '#171F1B',
    archBackground: '#1E2D24',
    archBorder: '#39473D',
    archInnerBorder: 'rgba(217, 154, 117, 0.4)',
    archGlow: 'rgba(255, 255, 255, 0.04)',
    archAccent: '#D99A75',
    archDivider: 'rgba(217, 154, 117, 0.35)',
    title: '#A8C5AE',
    tagline: '#D99A75',
    description: '#B2B9AF',
    primaryButtonBg: '#A8C5AE',
    primaryButtonText: '#171F1B',
    secondaryButtonBg: '#222D26',
    secondaryButtonBorder: '#39473D',
    secondaryButtonText: '#A8C5AE',
  },
  light: {
    background: '#F7F3EB',
    archBackground: '#204F3A',
    archBorder: '#2A634A',
    archInnerBorder: 'rgba(217, 154, 117, 0.45)',
    archGlow: 'rgba(255, 255, 255, 0.05)',
    archAccent: '#D99A75',
    archDivider: 'rgba(217, 154, 117, 0.35)',
    title: '#204F3A',
    tagline: '#ED841D',
    description: '#6F796E',
    primaryButtonBg: '#204F3A',
    primaryButtonText: '#FFFFFF',
    secondaryButtonBg: '#FFFFFF',
    secondaryButtonBorder: '#E8E1D5',
    secondaryButtonText: '#204F3A',
  },
};
