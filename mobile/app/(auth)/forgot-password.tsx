import { Button, Card, Header, Input, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import { useAppTheme } from '@/providers/theme-provider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { resetPassword, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const handleSubmit = async () => {
    if (!email.trim() || loading) return;
    setLoading(true);
    try { await resetPassword(email.trim()); setSuccess(true); } catch { /* AuthProvider exposes the error below. */ } finally { setLoading(false); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Reset password" onBack={() => router.replace('/(auth)/login')} />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingTop: 44 }}>
        <View style={{ width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft, marginBottom: 26 }}><Ionicons name={success ? 'mail-open-outline' : 'key-outline'} size={32} color={colors.accent} /></View>
        <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 12 }]}>{success ? 'Check your inbox.' : 'Let’s get you\nback in.'}</Text>
        <Text style={{ color: colors.secondaryText, marginBottom: 30 }}>{success ? `If there’s an account for ${email.trim()}, you’ll receive a link to reset your password.` : 'Enter your email and we’ll send you a link to choose a new password.'}</Text>
        <Card borderWidth={0} style={{ padding: 22 }}>
          {success ? <><Text accessibilityLiveRegion="polite" style={{ marginBottom: 22, color: colors.secondaryText }}>The email may take a moment. Check your spam folder, too.</Text><Button title="Back to sign in" onPress={() => router.replace('/(auth)/login')} size="lg" fullWidth /></> : <>
            {error && <Text accessibilityRole="alert" style={{ color: colors.danger, marginBottom: 16 }}>{error}</Text>}
            <Input label="Email address" value={email} onChangeText={value => { setEmail(value); if (error) clearError(); }} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" leftIcon="mail-outline" returnKeyType="send" onSubmitEditing={() => void handleSubmit()} />
            <Button title="Send reset link" onPress={() => void handleSubmit()} loading={loading} disabled={!email.trim()} size="lg" fullWidth />
          </>}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
