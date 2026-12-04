import { Button, Card, Header, Input, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAppTheme } from '@/providers/theme-provider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VoiceSearchScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const search = (term = query) => { if (term.trim()) router.push({ pathname: '/(customer)/search/results', params: { q: term.trim() } }); };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Search your way" />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingTop: 36 }}>
        <View style={{ width: 80, height: 80, borderRadius: 28, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 28 }}><Ionicons name="mic-outline" size={34} color={colors.accent} /></View>
        <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 12 }]}>Say what{ '\n' }you’re looking for.</Text>
        <Text style={{ color: colors.secondaryText, marginBottom: 28 }}>Tap the microphone on your device’s keyboard to dictate your search, or type it below.</Text>
        <Card style={{ padding: 22, marginBottom: 28 }} borderWidth={0}><Input label="What’s on your list?" value={query} onChangeText={setQuery} placeholder="Milk, fresh bread, coffee…" returnKeyType="search" onSubmitEditing={() => search()} /><Button title="Find products" icon="search-outline" onPress={() => search()} disabled={!query.trim()} fullWidth /></Card>
        <Text style={[Typography.headline, { marginBottom: 12 }]}>A few ideas</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{['Fresh produce', 'Bakery', 'Milk & eggs', 'Coffee'].map(term => <Pressable key={term} onPress={() => search(term)} style={{ paddingVertical: 12, paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.surface }}><Text style={{ fontSize: 15, color: colors.accent }}>{term}</Text></Pressable>)}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
