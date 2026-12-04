import '@/global.css';
import '@/lib/location-task'; // Register background task
import { registerForPushNotificationsAsync } from '@/lib/push-notifications';
import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { SocketProvider } from '@/providers/socket-provider';
import { ThemeProvider, useAppTheme } from '@/providers/theme-provider';
import { StatusBar } from 'expo-status-bar';
import { Slot, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function RootLayoutNav() {
  const { colors, isDark } = useAppTheme();
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    void registerForPushNotificationsAsync();
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // Redirect to login if not logged in
      router.replace('/(auth)/login');
    } else if (user) {
      // Redirect to appropriate dashboard if logged in but on auth screens or root
      if (inAuthGroup || !segments[0]) {
        if (user.role === 'CUSTOMER') {
          router.replace('/(customer)/home');
        } else if (user.role === 'DELIVERY_PARTNER') {
          router.replace('/(delivery)/dashboard');
        } else if (user.role === 'SHOPKEEPER' || user.role === 'ADMIN') {
          router.replace('/(merchant)/orders');
        } else {
          router.replace('/(customer)/home');
        }
      }
    }
  }, [user, loading, segments, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return <><StatusBar style={isDark ? 'light' : 'dark'} /><Slot /></>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
    <ThemeProvider>
    <AuthProvider>
      <SocketProvider>
        <RootLayoutNav />
      </SocketProvider>
    </AuthProvider>
    </ThemeProvider>
    </SafeAreaProvider>
  );
}
