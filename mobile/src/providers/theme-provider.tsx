import { darkColors, lightColors, type AppColors } from '@/constants/theme';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, useColorScheme } from 'react-native';

type Theme = { colors: AppColors; isDark: boolean; reduceMotion: boolean; reduceTransparency: boolean };
const ThemeContext = createContext<Theme>({ colors: lightColors, isDark: false, reduceMotion: true, reduceTransparency: false });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const isDark = useColorScheme() === 'dark';
  const [reduceMotion, setReduceMotion] = useState(true);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => {});
    const subscriptions = [AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)];
    if (Platform.OS === 'ios') {
      void AccessibilityInfo.isReduceTransparencyEnabled().then(value => { if (mounted) setReduceTransparency(value); }).catch(() => {});
      subscriptions.push(AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency));
    }
    if (Platform.OS === 'android') {
      void AccessibilityInfo.isHighTextContrastEnabled().then(value => { if (mounted) setHighContrast(value); }).catch(() => {});
      subscriptions.push(AccessibilityInfo.addEventListener('highTextContrastChanged', setHighContrast));
    }
    return () => { mounted = false; subscriptions.forEach(subscription => subscription.remove()); };
  }, []);
  const value = useMemo(() => {
    const palette = isDark ? darkColors : lightColors;
    const colors = highContrast ? { ...palette, secondaryText: palette.text, tertiaryText: palette.text, separator: palette.secondaryText } : palette;
    return { colors, isDark, reduceMotion, reduceTransparency };
  }, [isDark, reduceMotion, reduceTransparency, highContrast]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useAppTheme = () => useContext(ThemeContext);
export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(factory: (colors: AppColors) => T): T {
  const { colors } = useAppTheme();
  return useMemo(() => StyleSheet.create(factory(colors)), [colors, factory]);
}
