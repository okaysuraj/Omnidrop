import { Button, Card, Header, Input, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import { useAppTheme } from '@/providers/theme-provider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const roles = [
  { id: 'CUSTOMER', label: 'Shop', icon: 'bag-handle-outline', description: 'Your local favorites, delivered.' },
  { id: 'SHOPKEEPER', label: 'Sell', icon: 'storefront-outline', description: 'Bring your shop to the neighborhood.' },
  { id: 'DELIVERY_PARTNER', label: 'Deliver', icon: 'bicycle-outline', description: 'Make local deliveries on your schedule.' },
] as const;
export default function RegisterScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { register, error, clearError } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<typeof roles[number]['id']>('CUSTOMER');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const canSubmit = Boolean(fullName.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= 8);
  const handleRegister = async () => {
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      await register(email.trim(), password, fullName.trim(), role);
      router.replace(role === 'DELIVERY_PARTNER' ? '/(delivery)/dashboard' : role === 'SHOPKEEPER' ? '/(merchant)/orders' : '/(customer)/home');
    } catch { /* AuthProvider exposes the error below. */ } finally { setLoading(false); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Join the neighborhood" onBack={() => router.replace('/(auth)/login')} />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, paddingBottom: 36 }}>
        <Text accessibilityRole="header" style={[Typography.largeTitle, { marginTop: 12, marginBottom: 10 }]}>Good to have{ '\n' }you here.</Text>
        <Text style={{ color: colors.secondaryText, marginBottom: 28 }}>A few details, and you’re part of something local.</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>{roles.map(option => <Pressable key={option.id} accessibilityRole="radio" accessibilityState={{ checked: role === option.id }} onPress={() => setRole(option.id)} style={{ flex: 1, borderRadius: 18, alignItems: 'center', gap: 9, paddingVertical: 18, backgroundColor: role === option.id ? colors.accentSoft : colors.surface, borderWidth: 1, borderColor: role === option.id ? colors.accent : 'transparent' }}><Ionicons name={option.icon} size={24} color={role === option.id ? colors.accent : colors.secondaryText} /><Text style={{ fontSize: 15, fontWeight: '600', color: role === option.id ? colors.accent : colors.text }}>{option.label}</Text></Pressable>)}</View>
        <Text style={[Typography.footnote, { color: colors.secondaryText, marginBottom: 24 }]}>{roles.find(option => option.id === role)?.description}</Text>
        <Card borderWidth={0} style={{ padding: 22 }}>
          {error && <Text accessibilityRole="alert" style={{ color: colors.danger, marginBottom: 18 }}>{error}</Text>}
          <Input label="Full name" value={fullName} onChangeText={value => { setFullName(value); if (error) clearError(); }} placeholder="Your name" autoCapitalize="words" autoComplete="name" textContentType="name" leftIcon="person-outline" />
          <Input label="Email address" value={email} onChangeText={value => { setEmail(value); if (error) clearError(); }} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" leftIcon="mail-outline" />
          <Input label="Password" value={password} onChangeText={value => { setPassword(value); if (error) clearError(); }} placeholder="At least 8 characters" hint="Use 8 or more characters." secureTextEntry={!showPassword} autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" leftIcon="lock-closed-outline" rightIcon={showPassword ? 'visibility-off' : 'visibility'} onRightIconPress={() => setShowPassword(value => !value)} returnKeyType="go" onSubmitEditing={() => void handleRegister()} />
          <Button title="Create account" onPress={() => void handleRegister()} loading={loading} disabled={!canSubmit} fullWidth size="lg" style={{ marginTop: 6 }} />
        </Card>
        <Pressable onPress={() => router.replace('/(auth)/login')} style={{ alignItems: 'center', marginTop: 18 }}><Text style={{ color: colors.accent, fontSize: 15 }}>Already a neighbor? Sign in</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
