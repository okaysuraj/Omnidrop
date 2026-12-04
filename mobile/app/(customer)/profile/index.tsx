import { Badge, BottomNav, Card, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import { useAppTheme } from '@/providers/theme-provider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ComponentProps } from 'react';

export default function ProfileScreen() {
  const { colors, isDark } = useAppTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const name = user?.fullName || 'Your account';
  const rows: { label: string; detail: string; icon: ComponentProps<typeof Ionicons>['name']; route: Href }[] = [
    { label: 'Your orders', detail: 'Past purchases and live deliveries', icon: 'receipt-outline', route: '/(customer)/orders' },
    { label: 'Saved addresses', detail: 'Home, work, and everywhere in between', icon: 'location-outline', route: '/(customer)/addresses' },
    { label: 'Omni Wallet', detail: 'Balance, payments, and refunds', icon: 'wallet-outline', route: '/(customer)/wallet' },
    { label: 'Your neighborhood', detail: 'Discover shops close to you', icon: 'storefront-outline', route: '/(customer)/home' },
  ];
  const handleLogout = async () => {
    try { await logout(); router.replace('/(auth)/login'); } catch { Alert.alert('Couldn’t sign out', 'Please try again.'); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40 }}>
      <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 8 }]}>Your corner.</Text>
      <Text style={{ color: colors.secondaryText, marginBottom: 28 }}>All the little details, in one place.</Text>
      <Card borderWidth={0} style={{ padding: 24, marginBottom: 32, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ width: 64, height: 64, borderRadius: 24, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Text style={[Typography.title, { color: colors.accent }]}>{name.charAt(0).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}><Text style={[Typography.title2, { marginBottom: 3 }]}>{name}</Text><Text style={[Typography.footnote, { color: colors.secondaryText, marginBottom: 8 }]}>{user?.email}</Text><Badge label={user?.isVerified ? 'Verified account' : 'Omnidrop neighbor'} variant="green" /></View>
      </Card>
      <Text style={[Typography.footnote, { color: colors.secondaryText, marginLeft: 16, marginBottom: 10 }]}>Made for your day</Text>
      <Card borderWidth={0} style={{ paddingHorizontal: 18, marginBottom: 28 }}>
        {rows.map((row, index) => <Pressable key={row.label} onPress={() => router.push(row.route)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18, borderBottomWidth: index < rows.length - 1 ? 0.5 : 0, borderBottomColor: colors.separator }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={row.icon} size={21} color={colors.accent} /></View>
          <View style={{ flex: 1 }}><Text style={[Typography.headline, { marginBottom: 3 }]}>{row.label}</Text><Text style={[Typography.footnote, { color: colors.secondaryText }]}>{row.detail}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.tertiaryText} />
        </Pressable>)}
      </Card>
      <Card borderWidth={0} style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 28 }}><Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={22} color={colors.secondaryText} /><View style={{ flex: 1 }}><Text style={Typography.headline}>Appearance</Text><Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 3 }]}>Follows your device · {isDark ? 'Dark' : 'Light'}</Text></View></Card>
      <Pressable onPress={() => void handleLogout()} style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 18, alignItems: 'center', flexDirection: 'row', gap: 10 }}><Ionicons name="log-out-outline" size={21} color={colors.danger} /><Text style={{ color: colors.danger, fontWeight: '500' }}>Sign out</Text></Pressable>
      <Text style={[Typography.caption, { color: colors.tertiaryText, textAlign: 'center', marginTop: 30 }]}>A little closer. Every day.</Text>
    </ScrollView>
    <BottomNav currentTab="profile" />
  </SafeAreaView>;
}
