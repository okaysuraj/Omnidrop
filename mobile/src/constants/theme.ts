import { Platform } from 'react-native';

export const lightColors = {
  background: '#F5F6F4', surface: '#FFFFFF', elevated: '#FFFFFF', subtle: '#EEF0ED',
  text: '#18231C', secondaryText: '#59665E', tertiaryText: '#6D7871', separator: '#DDE3DC',
  accent: '#246B45', accentSoft: '#E4F0E5', onAccent: '#FFFFFF',
  success: '#246B45', successSoft: '#E4F0E5', danger: '#BB3939', dangerSoft: '#FBEAEA',
  warning: '#8A5A11', warningSoft: '#FFF1D8', tint: '#2864B6', tintSoft: '#EAF1FC',
  inverse: '#F8FAF7', scrim: 'rgba(15, 26, 19, 0.36)', chrome: 'rgba(255, 255, 255, 0.96)',
} as const;

export type AppColors = { [Key in keyof typeof lightColors]: string };

export const darkColors: AppColors = {
  background: '#101612', surface: '#1B231E', elevated: '#263029', subtle: '#263029',
  text: '#F2F5F0', secondaryText: '#B2BDB4', tertiaryText: '#9AA89E', separator: '#36423A',
  accent: '#9AD4A7', accentSoft: '#253E2D', onAccent: '#102A1A',
  success: '#9AD4A7', successSoft: '#253E2D', danger: '#FFAAAA', dangerSoft: '#422626',
  warning: '#E8C17F', warningSoft: '#3A3020', tint: '#A3C7FF', tintSoft: '#22324B',
  inverse: '#18231C', scrim: 'rgba(0, 0, 0, 0.6)', chrome: 'rgba(27, 35, 30, 0.97)',
};

export const Typography = {
  largeTitle: { fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -1.1 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.7 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 },
  headline: { fontSize: 17, lineHeight: 23, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  subhead: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '500', letterSpacing: 0.1 },
} as const;

export const Radius = { small: 12, medium: 18, large: 24, pill: 999 } as const;
export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const Spring = { stiffness: 420, damping: 41, mass: 1 } as const;
export const Shadows = {
  sm: { shadowColor: '#152B1B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.035, shadowRadius: 8, elevation: 1 },
  md: { shadowColor: '#152B1B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 2 },
  lg: { shadowColor: '#152B1B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
  none: { shadowColor: 'transparent', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
} as const;
export const systemFont = Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' });
