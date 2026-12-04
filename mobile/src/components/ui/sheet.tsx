import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/providers/theme-provider';
import { Typography } from '@/constants/theme';
import { Text } from './index';
import { Pressable } from './pressable';

export function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const { colors, reduceMotion } = useAppTheme();
  const nativeSheet = Platform.OS === 'ios';
  return <Modal visible={visible} onRequestClose={onClose} allowSwipeDismissal={nativeSheet} presentationStyle={nativeSheet ? 'pageSheet' : 'overFullScreen'} transparent={!nativeSheet} animationType={reduceMotion ? 'fade' : 'slide'}>
    <KeyboardAvoidingView behavior={nativeSheet ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: nativeSheet ? colors.background : colors.scrim }}>
      {!nativeSheet && <Pressable accessibilityLabel="Dismiss sheet" onPress={onClose} style={StyleSheet.absoluteFill} />}
      <SafeAreaView edges={['bottom']} accessibilityViewIsModal style={{ backgroundColor: colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: nativeSheet ? '100%' : '90%', flex: nativeSheet ? 1 : undefined, paddingTop: 10 }}>
        <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: colors.separator, alignSelf: 'center', marginBottom: 14 }} />
        <View style={{ paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 }}>
          <Text accessibilityRole="header" style={[Typography.title2, { flex: 1 }]}>{title}</Text>
          <Pressable onPress={onClose} accessibilityLabel={`Close ${title.toLowerCase()}`} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', backgroundColor: colors.subtle }}><Ionicons name="close" size={23} color={colors.secondaryText} /></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 28 }}>{children}</ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  </Modal>;
}
