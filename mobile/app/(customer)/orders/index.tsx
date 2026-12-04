import { Text, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  BottomNav,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import type * as Models from '@/types';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CustomerOrdersListScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [orders, setOrders] = useState<Models.Order[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | "Current" | 'COMPLETED'>('ALL');
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await api.orders.myOrders();
      setOrders(data.items);
    } catch (e) {
      console.error('Failed to load orders', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadgeVariant = (
    status: string,
  ): 'yellow' | 'green' | 'red' | 'black' | 'white' => {
    switch (status) {
      case 'PENDING':
      case 'CONFIRMED':
      case 'PREPARING':
        return 'yellow';
      case 'READY_FOR_PICKUP':
      case 'PICKED_UP':
      case 'OUT_FOR_DELIVERY':
        return 'green';
      case 'DELIVERED':
        return 'black';
      case 'CANCELLED':
        return 'red';
      default:
        return 'white';
    }
  };

  const isActiveOrder = (status: string) =>
    [
      'PENDING',
      'CONFIRMED',
      'PREPARING',
      'READY_FOR_PICKUP',
      'PICKED_UP',
      'OUT_FOR_DELIVERY',
    ].includes(status);

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "Current") return isActiveOrder(o.status);
    if (activeTab === 'COMPLETED') return o.status === 'DELIVERED' || o.status === 'CANCELLED';
    return true;
  });

  const renderOrderItem = useCallback(
    ({ item: order }: { item: Models.Order }) => {
      const isLive = isActiveOrder(order.status);
      const itemCount =
        order.items?.reduce((acc: number, i) => acc + (i.quantity || 1), 0) ||
        order.items?.length ||
        1;

      return (
        <Card style={{ padding: 14, marginBottom: 12 }}>
          <Pressable
            activeOpacity={0.9}
            onPress={() => router.push(`/(customer)/order/${order.id}`)}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 8,
              }}
            >
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                  numberOfLines={1}
                >
                  {order.store?.name || 'Local Store Hub'}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '500', color: colors.secondaryText, marginTop: 2 }}>
                  Order #{order.id.slice(0, 8).toUpperCase()} ·{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              <Badge label={order.status} variant={getStatusBadgeVariant(order.status)} />
            </View>

            <View
              style={{
                borderTopWidth: 0.5,
                borderTopColor: colors.separator,
                paddingTop: 8,
                marginTop: 4,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text style={{ fontSize: 12, fontWeight: '500', color: colors.secondaryText }}>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: colors.text,
                    marginTop: 1,
                  }}
                >
                  ₹{Number(order.total).toFixed(0)}
                </Text>
              </View>

              <View
                style={[
                  { borderRadius: 18,
                    backgroundColor: isLive ? colors.accentSoft : colors.surface,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    flexDirection: 'row',
                    alignItems: 'center',
                  },
                  isLive ? Shadows.sm : undefined,
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: colors.text,
                    marginRight: 4,
                  }}
                >
                  {isLive ? 'Live Track' : 'View Receipt'}
                </Text>
                <MaterialIcons name="arrow-forward" size={14} color={colors.text} />
              </View>
            </View>
          </Pressable>
        </Card>
      );
    },
    [router, colors],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header
        title="Your orders"
        subtitle="Little deliveries, all in one place"
        rightAction={
          <Pressable accessibilityLabel="Refresh"
            activeOpacity={0.8}
            onPress={fetchOrders}
            style={[
              { borderRadius: 18,
                width: 36,
                height: 36,
                backgroundColor: colors.surface,
                borderWidth: 0.5,
                borderColor: colors.separator,
                alignItems: 'center',
                justifyContent: 'center',
              },
              Shadows.sm,
            ]}
          >
            <MaterialIcons name="refresh" size={20} color={colors.text} />
          </Pressable>
        }
      />

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderItem}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        windowSize={5}
        maxToRenderPerBatch={8}
        removeClippedSubviews={true}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchOrders}
            tintColor={colors.text}
          />
        }
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {(['ALL', "Current", 'COMPLETED'] as const).map((tab) => {
              const isSelected = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  activeOpacity={0.8}
                  style={[
                    { borderRadius: 18,
                      flex: 1,
                      borderWidth: 0.5,
                      borderColor: colors.separator,
                      backgroundColor: isSelected ? colors.accentSoft : colors.surface,
                      paddingVertical: 8,
                      alignItems: 'center',
                    },
                    isSelected ? Shadows.sm : undefined,
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: colors.text,
                    }}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
          ) : (
            <Card style={{ padding: 30, alignItems: 'center', marginTop: 20 }}>
              <MaterialIcons name="receipt-long" size={48} color={colors.text} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  marginTop: 12,
                }}
              >
                Your first local find awaits
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.secondaryText,
                  textAlign: 'center',
                  marginTop: 4,
                  marginBottom: 16,
                }}
              >
                Your orders and delivery updates will appear here.
              </Text>
              <Pressable
                onPress={() => router.push('/(customer)/products')}
                style={[
                  { borderRadius: 18,
                    backgroundColor: colors.accentSoft,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                  },
                  Shadows.sm,
                ]}
              >
                <Text
                  style={{
                    fontWeight: '600',
                    fontSize: 14,
                    color: colors.text,
                  }}
                >
                  Explore products
                </Text>
              </Pressable>
            </Card>
          )
        }
      />

      {/* Unified Bottom Nav */}
      <BottomNav currentTab="orders" />
    </SafeAreaView>
  );
}
