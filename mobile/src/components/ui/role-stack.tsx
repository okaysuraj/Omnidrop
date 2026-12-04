import { Stack } from 'expo-router';
import { useAppTheme } from '@/providers/theme-provider';

export function RoleStack() {
  const { colors, reduceMotion } = useAppTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: reduceMotion ? 'fade' : 'slide_from_right', gestureEnabled: true }} />;
}
