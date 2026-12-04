import { Button, Card, Input, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import { useAppTheme } from '@/providers/theme-provider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { login, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    if (!email.trim() || !password || loading) return;
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      router.replace(user?.role === 'DELIVERY_PARTNER' ? '/(delivery)/dashboard' : user?.role === 'SHOPKEEPER' || user?.role === 'ADMIN' ? '/(merchant)/orders' : '/(customer)/home');
    } catch { /* AuthProvider exposes the error below. */ } finally { setLoading(false); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 24, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 46 }}>
          <View style={{ width: 42, height: 42, borderRadius: 15, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="cube-outline" size={24} color={colors.onAccent} /></View>
          <Text style={[Typography.title2, { letterSpacing: -0.7 }]}>omnidrop</Text>
        </View>
        <View style={{ width: 68, height: 68, borderRadius: 24, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}><Ionicons name="bag-handle-outline" size={32} color={colors.accent} /></View>
        <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 10 }]}>A little local.{ '\n' }A lot to love.</Text>
        <Text style={[Typography.body, { color: colors.secondaryText, marginBottom: 30 }]}>Welcome back. Your neighborhood is just a tap away.</Text>
        <Card borderWidth={0} style={{ padding: 22 }}>
          {error && <View accessibilityRole="alert" style={{ backgroundColor: colors.dangerSoft, padding: 14, borderRadius: 14, marginBottom: 18 }}><Text style={{ color: colors.danger, fontSize: 14 }}>{error}</Text></View>}
          <Input label="Email address" value={email} onChangeText={value => { setEmail(value); if (error) clearError(); }} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" leftIcon="mail-outline" returnKeyType="next" />
          <Input label="Password" value={password} onChangeText={value => { setPassword(value); if (error) clearError(); }} placeholder="Your password" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete="current-password" textContentType="password" leftIcon="lock-closed-outline" rightIcon={showPassword ? 'visibility-off' : 'visibility'} onRightIconPress={() => setShowPassword(value => !value)} returnKeyType="go" onSubmitEditing={() => void handleLogin()} />
          <Pressable onPress={() => router.push('/(auth)/forgot-password')} style={{ alignSelf: 'flex-end', marginTop: -8, marginBottom: 12 }}><Text style={{ color: colors.accent, fontSize: 14, fontWeight: '500' }}>Forgot password?</Text></Pressable>
          <Button title="Sign in" onPress={() => void handleLogin()} loading={loading} disabled={!email.trim() || !password} fullWidth size="lg" />
        </Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 22, gap: 5 }}><Text style={{ color: colors.secondaryText, fontSize: 15 }}>New around here?</Text><Pressable onPress={() => router.push('/(auth)/register')}><Text style={{ color: colors.accent, fontSize: 15, fontWeight: '600' }}>Create an account</Text></Pressable></View>
        {__DEV__ && <View style={{ marginTop: 28, alignItems: 'center' }}><Text style={[Typography.caption, { color: colors.secondaryText, marginBottom: 4 }]}>Development accounts</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>{[{ label: 'Customer', email: 'customer@omnidrop.com' }, { label: 'Merchant', email: 'merchant@omnidrop.com' }, { label: 'Delivery', email: 'rider@omnidrop.com' }].map(account => <Pressable key={account.label} onPress={() => { setEmail(account.email); setPassword('password123'); clearError(); }}><Text style={{ fontSize: 13, color: colors.accent }}>{account.label}</Text></Pressable>)}</View></View>}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
