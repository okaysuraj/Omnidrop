import { Badge, Button, Card, Header, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { useSocket } from '@/providers/socket-provider';
import { useAppTheme } from '@/providers/theme-provider';
import type { Order, OrderStatusPayload, DeliveryLocationPayload } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const stages: { title: string; detail: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { title: 'Order received', detail: 'Your neighborhood store has your order.', icon: 'receipt-outline' },
  { title: 'A little care, in every bag', detail: 'The store is preparing your items.', icon: 'bag-handle-outline' },
  { title: 'Ready for pickup', detail: 'Waiting for your delivery partner.', icon: 'storefront-outline' },
  { title: 'Around the corner', detail: 'Your delivery partner is on the way.', icon: 'bicycle-outline' },
  { title: 'At your doorstep', detail: 'Enjoy your neighborhood favorites.', icon: 'home-outline' },
];
function stepFor(status: Order['status']) { return status === 'DELIVERED' ? 4 : ['PICKED_UP', 'OUT_FOR_DELIVERY'].includes(status) ? 3 : status === 'READY_FOR_PICKUP' ? 2 : status === 'PREPARING' ? 1 : 0; }
export default function OrderTrackScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { socket, connected } = useSocket();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [locationUpdated, setLocationUpdated] = useState(false);
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    void (id ? api.orders.byId(id) : api.orders.myOrders().then(result => result.items.find(item => !['DELIVERED', 'CANCELLED'].includes(item.status)) ?? result.items[0] ?? null)).then(value => { if (mounted) setOrder(value); }).catch(() => {}).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);
  useEffect(() => {
    if (!socket || !connected || !order?.id) return;
    const orderId = order.id;
    socket.emit('room:join_order', { orderId });
    const updateStatus = (data: OrderStatusPayload) => { if (data.orderId === orderId) setOrder(previous => previous ? { ...previous, status: data.status } : previous); };
    const updateLocation = (data: DeliveryLocationPayload) => { if (data.orderId === orderId && Number.isFinite(data.lat) && Number.isFinite(data.lng)) setLocationUpdated(true); };
    socket.on('order:status_updated', updateStatus);
    socket.on('delivery:location_updated', updateLocation);
    // Refetch after reconnect so missed socket events cannot leave stale progress.
    void api.orders.byId(orderId).then(setOrder).catch(() => {});
    return () => { socket.off('order:status_updated', updateStatus); socket.off('delivery:location_updated', updateLocation); socket.emit('room:leave_order', { orderId }); };
  }, [socket, connected, order?.id]);
  const step = order ? stepFor(order.status) : 0;
  const cancelled = order?.status === 'CANCELLED';
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <Header title="Your delivery" subtitle={order ? `Order #${order.id.slice(0, 8).toUpperCase()}` : undefined} />
    {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: 60 }} /> : !order ? <View style={{ padding: 24, gap: 18 }}><Text style={Typography.title2}>No delivery to track</Text><Text style={{ color: colors.secondaryText }}>Your order history has all your latest details.</Text><Button title="View your orders" onPress={() => router.replace('/(customer)/orders')} /></View> : <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, paddingBottom: 36 }}>
      <View style={{ marginTop: 12, marginBottom: 24 }}><Badge label={cancelled ? 'Cancelled' : order.status === 'DELIVERED' ? 'Delivered' : connected ? 'Live updates' : 'Connecting to updates'} variant={cancelled ? 'red' : 'green'} /><Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[Typography.largeTitle, { marginTop: 18, marginBottom: 10 }]}>{cancelled ? 'This order\nwas cancelled.' : stages[step].title + '.'}</Text><Text style={{ color: colors.secondaryText }}>{cancelled ? 'You can find payment and order details in your order history.' : stages[step].detail}</Text></View>
      {!cancelled && <Card borderWidth={0} style={{ padding: 22, marginBottom: 20 }}>
        {stages.map((stage, index) => <View key={stage.title} style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ alignItems: 'center' }}><View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: index <= step ? colors.accentSoft : colors.subtle, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={index < step ? 'checkmark' : stage.icon} size={20} color={index <= step ? colors.accent : colors.tertiaryText} /></View>{index < stages.length - 1 && <View style={{ width: 2, minHeight: 30, flex: 1, backgroundColor: index < step ? colors.accent : colors.separator, marginVertical: 5 }} />}</View>
          <View style={{ flex: 1, paddingTop: 8, paddingBottom: index === stages.length - 1 ? 0 : 24 }}><Text style={[Typography.headline, { color: index <= step ? colors.text : colors.secondaryText }]}>{stage.title}</Text>{index === step && <Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 4 }]}>{stage.detail}</Text>}</View>
        </View>)}
      </Card>}
      {step === 3 && locationUpdated && <Card bg={colors.accentSoft} borderWidth={0} style={{ padding: 18, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Ionicons name="bicycle-outline" size={26} color={colors.accent} /><Text style={{ fontSize: 15, color: colors.accent, flex: 1 }}>Your delivery partner’s location has updated.</Text></Card>}
      <Card borderWidth={0} style={{ padding: 22, gap: 22, marginBottom: 24 }}>{[{ title: 'From the store', value: order.store?.name ?? 'Your neighborhood store', detail: order.store?.address, icon: 'storefront-outline' }, { title: 'To your door', value: order.deliveryAddress, detail: order.deliveryInstructions, icon: 'location-outline' }].map(place => <View key={place.title} style={{ flexDirection: 'row', gap: 14 }}><Ionicons name={place.icon as 'location-outline' | 'storefront-outline'} size={22} color={colors.accent} /><View style={{ flex: 1 }}><Text style={[Typography.footnote, { color: colors.secondaryText, marginBottom: 5 }]}>{place.title}</Text><Text style={Typography.headline}>{place.value}</Text>{place.detail && <Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 4 }]}>{place.detail}</Text>}</View></View>)}</Card>
      {order.status === 'DELIVERED' && <Button title="How was your delivery?" onPress={() => router.push({ pathname: '/(customer)/order/rate', params: { orderId: order.id } })} fullWidth size="lg" />}
      <Button title="View your orders" variant="secondary" onPress={() => router.replace('/(customer)/orders')} fullWidth style={{ marginTop: 12 }} />
    </ScrollView>}
  </SafeAreaView>;
}
