import { Badge, Button, Card, Header, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAppTheme } from '@/providers/theme-provider';
import type { Address } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LocationSelectionScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [saving, setSaving] = useState(false);
  useFocusEffect(useCallback(() => { let mounted = true; void api.users.getAddresses().then(value => { if (mounted) { setAddresses(value); setSelectedId((value.find(address => address.isDefault) ?? value[0])?.id ?? ''); } }).catch(() => { Alert.alert('Couldn’t load addresses', 'Please try again.'); }).finally(() => { if (mounted) setLoading(false); }); return () => { mounted = false; }; }, []));
  const selectAddress = async () => {
    if (!selectedId || saving) return;
    setSaving(true);
    try { await api.users.updateAddress(selectedId, { isDefault: true }); router.replace('/(customer)/home'); } catch { Alert.alert('Couldn’t select address', 'Please try again.'); } finally { setSaving(false); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Your neighborhood" />
    <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 32 }}>
      <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}><Ionicons name="location-outline" size={32} color={colors.accent} /></View>
      <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 12 }]}>Good things,{ '\n' }close to you.</Text><Text style={{ color: colors.secondaryText, marginBottom: 28 }}>Choose where you’d like your neighborhood favorites delivered.</Text>
      {loading ? <ActivityIndicator color={colors.accent} /> : <View style={{ gap: 12, marginBottom: 24 }}>{addresses.map(address => <Card key={address.id} onPress={() => setSelectedId(address.id)} bg={selectedId === address.id ? colors.accentSoft : colors.surface} borderWidth={0} style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Ionicons name={address.label.toLowerCase() === 'work' ? 'business-outline' : 'home-outline'} size={24} color={colors.accent} /><View style={{ flex: 1 }}><Text style={Typography.headline}>{address.label}</Text><Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 4 }]}>{address.addressLine1}, {address.city}</Text></View>{selectedId === address.id && <Badge label="Selected" variant="green" />}</Card>)}{!addresses.length && <Card style={{ padding: 22 }}><Text style={Typography.headline}>Let’s start with your address</Text><Text style={{ color: colors.secondaryText, marginTop: 8 }}>Save a place to discover the shops around you.</Text></Card>}</View>}
      <Button title="Add or manage addresses" variant="secondary" onPress={() => router.push('/(customer)/addresses')} fullWidth />
    </ScrollView>
    <View style={{ padding: 24 }}><Button title="Deliver here" disabled={!selectedId} loading={saving} onPress={() => void selectAddress()} fullWidth size="lg" /></View>
  </SafeAreaView>;
}
