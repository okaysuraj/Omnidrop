import { BottomNav, Card, Header, Input, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAppTheme } from '@/providers/theme-provider';
import type { Category } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const recentKey = 'omnidrop.recent-searches';
export default function GlobalSearchScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    let mounted = true;
    void AsyncStorage.getItem(recentKey).then(value => { if (!value || !mounted) return; const saved: unknown = JSON.parse(value); if (Array.isArray(saved)) setRecent(saved.filter((item): item is string => typeof item === 'string').slice(0, 6)); }).catch(() => {});
    void api.products.categories().then(value => { if (mounted) setCategories(value); }).catch(() => {});
    return () => { mounted = false; };
  }, []);
  const search = (term: string) => {
    if (!term.trim()) return;
    Keyboard.dismiss();
    const next = [term.trim(), ...recent.filter(item => item !== term.trim())].slice(0, 6);
    setRecent(next);
    void AsyncStorage.setItem(recentKey, JSON.stringify(next)).catch(() => {});
    router.push({ pathname: '/(customer)/search/results', params: { q: term.trim() } });
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
    <Header title="Find your favorites" />
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, paddingBottom: 36 }}>
      <Text accessibilityRole="header" style={[Typography.largeTitle, { marginTop: 10, marginBottom: 12 }]}>What’s on{ '\n' }your list?</Text><Text style={{ color: colors.secondaryText, marginBottom: 24 }}>The everyday. The unexpected. A little of both.</Text>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 18 }}><Input value={query} onChangeText={setQuery} placeholder="Search products…" leftIcon="search-outline" returnKeyType="search" onSubmitEditing={() => search(query)} containerStyle={{ flex: 1, marginBottom: 0 }} /><Pressable accessibilityLabel="Dictate a search" onPress={() => router.push('/(customer)/search/voice')} style={{ width: 52, height: 54, borderRadius: 18, alignItems: 'center', backgroundColor: colors.accentSoft }}><Ionicons name="mic-outline" size={22} color={colors.accent} /></Pressable></View>
      {query.trim() ? <Pressable onPress={() => search(query)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 }}><Ionicons name="search-outline" size={20} color={colors.accent} /><Text style={{ flex: 1, color: colors.accent }}>Search for “{query.trim()}”</Text><Ionicons name="arrow-forward" size={20} color={colors.accent} /></Pressable> : null}
      {recent.length > 0 && <View style={{ marginTop: 18, marginBottom: 28 }}><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}><Text style={Typography.title2}>Recent searches</Text><Pressable onPress={() => { setRecent([]); void AsyncStorage.removeItem(recentKey).catch(() => {}); }}><Text style={{ fontSize: 14, color: colors.accent }}>Clear</Text></Pressable></View><Card borderWidth={0} style={{ paddingHorizontal: 18 }}>{recent.map((term, index) => <Pressable key={term} onPress={() => search(term)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderBottomWidth: index < recent.length - 1 ? 0.5 : 0, borderBottomColor: colors.separator }}><Ionicons name="time-outline" size={19} color={colors.secondaryText} /><Text style={{ flex: 1, fontSize: 15 }}>{term}</Text><Ionicons name="arrow-up-outline" size={17} color={colors.tertiaryText} style={{ transform: [{ rotate: '45deg' }] }} /></Pressable>)}</Card></View>}
      <Text style={[Typography.title2, { marginTop: 10, marginBottom: 16 }]}>A few ideas</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 32 }}>{['Fresh produce', 'Sourdough', 'Coffee', 'Milk & eggs', 'Something sweet'].map(term => <Pressable key={term} onPress={() => search(term)} style={{ paddingHorizontal: 18, paddingVertical: 12, borderRadius: 22, backgroundColor: colors.surface }}><Text style={{ fontSize: 14, color: colors.accent }}>{term}</Text></Pressable>)}</View>
      {categories.length > 0 && <><Text style={[Typography.title2, { marginBottom: 16 }]}>Explore the aisles</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{categories.map((category, index) => <Card key={category.id} onPress={() => router.push({ pathname: '/(customer)/products', params: { categoryId: category.id } })} borderWidth={0} bg={index % 2 ? colors.surface : colors.accentSoft} style={{ width: '47%', minHeight: 118, padding: 18, gap: 14 }}><Ionicons name={index % 2 ? 'basket-outline' : 'leaf-outline'} size={25} color={colors.accent} /><Text style={Typography.headline}>{category.name}</Text></Card>)}</View></>}
    </ScrollView><BottomNav currentTab="catalog" />
  </SafeAreaView>;
}
