import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import type { DeliveryTask } from '@/types';
import { useAppTheme } from '@/providers/theme-provider';
import { Text } from './index';

export function DeliveryMap({ task }: { task: DeliveryTask }) {
  const { colors } = useAppTheme();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10, backgroundColor: colors.accentSoft }}>
    <Ionicons name="navigate-outline" size={30} color={colors.accent} />
    <Text style={{ fontWeight: '600', textAlign: 'center' }}>{task.order?.store?.name ?? 'Pickup store'}</Text>
    <Text style={{ fontSize: 14, color: colors.secondaryText, textAlign: 'center' }}>{task.order?.deliveryAddress ?? 'Delivery address'}</Text>
  </View>;
}
