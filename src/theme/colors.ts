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
    background: '#F6F3EC',
    headerBorder: '#E8E3D8',
    iconButtonBg: '#FDFCF9',
    iconButtonBorder: '#E5E0D5',
    iconColor: '#1F3229',
    brandBadgeBg: '#C07D53',
    brandBadgeIcon: '#1F3229',
    brandTitle: '#1F3229',
    brandSubtitle: '#6C726C',
    cardBg: '#FDFCF9',
    cardBorder: '#EAE5DA',
    bannerBg: '#23372E',
    bannerText: '#FFFFFF',
    bannerAccent: '#D5B08B',
    eyebrow: '#9E6342',
    heading: '#1F3229',
    subtitle: '#6C726C',
    label: '#1F3229',
    inputBg: '#FDFCF9',
    inputBorder: '#E2DFD7',
    inputText: '#1F3229',
    placeholder: '#8A8E88',
    primaryButtonBg: '#24362D',
    primaryButtonText: '#FFFFFF',
    divider: '#ECE8DF',
    mutedText: '#6C726C',
    linkText: '#1F3229',
    demoText: '#55605A',
    footnote: '#7E837D',
    error: '#DC2626',
    errorBg: '#FEF2F2',
  },
  dark: {
    background: '#18221C',
    headerBorder: '#28372E',
    iconButtonBg: '#202D26',
    iconButtonBorder: '#324239',
    iconColor: '#B4C8B4',
    brandBadgeBg: '#C07D53',
    brandBadgeIcon: '#18221C',
    brandTitle: '#ADC2AE',
    brandSubtitle: '#A9B6AA',
    cardBg: '#1F2C24',
    cardBorder: '#324239',
    bannerBg: '#283B32',
    bannerText: '#F6F3EC',
    bannerAccent: '#D5B08B',
    eyebrow: '#C6926C',
    heading: '#ADC2AE',
    subtitle: '#A9B6AA',
    label: '#D4E0D5',
    inputBg: '#18221C',
    inputBorder: '#324239',
    inputText: '#F6F3EC',
    placeholder: '#7C8B7F',
    primaryButtonBg: '#B4C8B4',
    primaryButtonText: '#18221C',
    divider: '#2E3E34',
    mutedText: '#A9B6AA',
    linkText: '#B4C8B4',
    demoText: '#B4C8B4',
    footnote: '#849387',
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
