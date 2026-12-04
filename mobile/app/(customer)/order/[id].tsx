import { Button, Card, Header, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAppTheme } from '@/providers/theme-provider';
import type { Order } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderConfirmationScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    if (!id) { setLoading(false); return; }
    void api.orders.byId(id).then(value => { if (mounted) setOrder(value); }).catch(() => {}).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Your order" showBack={false} rightAction={<Pressable accessibilityLabel="Close order" onPress={() => router.replace('/(customer)/orders')} style={{ width: 44, alignItems: 'center' }}><Ionicons name="close" size={24} color={colors.secondaryText} /></Pressable>} />
    {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: 60 }} /> : !order ? <View style={{ padding: 24, gap: 18 }}><Text style={Typography.title2}>We couldn’t load this order</Text><Text style={{ color: colors.secondaryText }}>Your order history will have the latest details.</Text><Button title="View your orders" onPress={() => router.replace('/(customer)/orders')} /></View> : <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, paddingBottom: 32 }}>
        <View style={{ width: 80, height: 80, borderRadius: 28, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginTop: 16, marginBottom: 26 }}><Ionicons name={order.status === 'CANCELLED' ? 'close-outline' : 'checkmark-outline'} size={40} color={colors.accent} /></View>
        <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 12 }]}>{order.status === 'CANCELLED' ? 'Order cancelled.' : order.status === 'DELIVERED' ? 'Good things, delivered.' : 'Thanks for\nshopping local.'}</Text>
        <Text style={{ color: colors.secondaryText, marginBottom: 30 }}>Order #{order.id.slice(0, 8).toUpperCase()} · {order.store?.name ?? 'Your neighborhood store'}</Text>
        <Card borderWidth={0} style={{ padding: 22, marginBottom: 20 }}>
          <Text style={[Typography.headline, { marginBottom: 16 }]}>Your order details</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 18 }}><Ionicons name="location-outline" size={22} color={colors.accent} /><View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '500' }}>Delivery address</Text><Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 4 }]}>{order.deliveryAddress}</Text></View></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Ionicons name="card-outline" size={22} color={colors.accent} /><View style={{ flex: 1 }}><Text style={{ fontSize: 15, fontWeight: '500' }}>Payment</Text><Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 4 }]}>{order.paymentMethod === 'COD' ? 'Cash on delivery' : order.paymentMethod === 'WALLET' ? 'Omni Wallet' : 'Online payment'}</Text></View></View>
        </Card>
        <Card borderWidth={0} style={{ padding: 22 }}><Text style={[Typography.headline, { marginBottom: 16 }]}>A few good things</Text>
          {order.items?.map(item => <View key={item.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: colors.separator }}><Text style={{ fontSize: 14, color: colors.secondaryText }}>{item.quantity} ×</Text><Text style={{ flex: 1, fontSize: 15 }}>{item.name}</Text><Text style={{ fontSize: 15, fontWeight: '500' }}>₹{(Number(item.unitPrice) * item.quantity).toFixed(0)}</Text></View>)}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }}><Text style={Typography.headline}>Total</Text><Text style={Typography.title2}>₹{Number(order.total).toFixed(0)}</Text></View>
        </Card>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}><Button title={order.status === 'DELIVERED' || order.status === 'CANCELLED' ? 'View your orders' : 'Track your delivery'} size="lg" fullWidth onPress={() => order.status === 'DELIVERED' || order.status === 'CANCELLED' ? router.replace('/(customer)/orders') : router.push({ pathname: '/(customer)/order/track', params: { id: order.id } })} /></View>
    </>}
  </SafeAreaView>;
}
