export type ThemeMode = 'light' | 'dark';

export type AppThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceWarm: string;
  primary: string;
  primaryText: string;
  headerBg: string;
  headerText: string;
  headerSubtext: string;
  accent: string;
  accentText: string;
  text: string;
  textSecondary: string;
  border: string;
  contourLine: string;
  error: string;
  errorBg: string;
  success: string;
  warningBg: string;
  warningText: string;
  tabBarBg: string;
  tabBarBorder: string;
};

export const lightTheme: AppThemeColors = {
  background: '#F7F3EB',
  surface: '#FFFFFF',
  surfaceMuted: '#EFE9DD',
  surfaceWarm: '#FDF3E7',
  primary: '#204F3A',
  primaryText: '#FFFFFF',
  headerBg: '#204F3A',
  headerText: '#FFFFFF',
  headerSubtext: '#D3E2D9',
  accent: '#ED841D',
  accentText: '#FFFFFF',
  text: '#282C29',
  textSecondary: '#6F796E',
  border: '#E8E1D5',
  contourLine: 'rgba(182, 162, 132, 0.22)',
  error: '#DC2626',
  errorBg: '#FEF2F2',
  success: '#16A34A',
  warningBg: '#FEF3C7',
  warningText: '#92400E',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E8E1D5',
};

export const darkTheme: AppThemeColors = {
  background: '#171F1B',
  surface: '#222D26',
  surfaceMuted: '#2B3830',
  surfaceWarm: '#2C322A',
  primary: '#A8C5AE',
  primaryText: '#171F1B',
  headerBg: '#1E2D24',
  headerText: '#F1EEE6',
  headerSubtext: '#B2B9AF',
  accent: '#D99A75',
  accentText: '#171F1B',
  text: '#F1EEE6',
  textSecondary: '#B2B9AF',
  border: '#39473D',
  contourLine: 'rgba(168, 197, 174, 0.09)',
  error: '#F87171',
  errorBg: 'rgba(220, 38, 38, 0.14)',
  success: '#4ADE80',
  warningBg: 'rgba(217, 154, 117, 0.18)',
  warningText: '#F1EEE6',
  tabBarBg: '#1C2620',
  tabBarBorder: '#39473D',
};
