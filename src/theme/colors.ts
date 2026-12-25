export interface AppTheme {
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  secondary: string;
  secondaryDark: string;
  accent: string;
  accentDark: string;
  danger: string;
  dangerDark: string;
  dangerSoft: string;
  warning: string;
  warningDark: string;
  warningSoft: string;
  purple: string;
  purpleDark: string;
  cardShadow: string;
}

export const lightTheme: AppTheme = {
  isDark: false,
  bg: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3F8',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#58CC02',
  primaryDark: '#46A302',
  primarySoft: '#EBFCE0',
  secondary: '#1CB0F6',
  secondaryDark: '#148CC6',
  accent: '#FF9600',
  accentDark: '#CC7700',
  danger: '#FF4B4B',
  dangerDark: '#D93434',
  dangerSoft: '#FFE8E8',
  warning: '#FFC800',
  warningDark: '#D4A500',
  warningSoft: '#FFF8D6',
  purple: '#CE82FF',
  purpleDark: '#A55CE0',
  cardShadow: '#0F172A',
};

export const darkTheme: AppTheme = {
  isDark: true,
  bg: '#131F24',
  surface: '#1B2B33',
  surfaceAlt: '#243842',
  border: '#2E4652',
  borderStrong: '#3B5866',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#58CC02',
  primaryDark: '#3E8F01',
  primarySoft: '#1D3A19',
  secondary: '#1CB0F6',
  secondaryDark: '#1281B8',
  accent: '#FF9600',
  accentDark: '#C97500',
  danger: '#FF5A5A',
  dangerDark: '#C93030',
  dangerSoft: '#3F1D22',
  warning: '#FFD43B',
  warningDark: '#C9A218',
  warningSoft: '#3B3418',
  purple: '#CE82FF',
  purpleDark: '#9A52D4',
  cardShadow: '#000000',
};
