import { Text, Pressable } from '@/components/ui';
import { useAppTheme, useThemedStyles } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import type * as Models from '@/types';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MerchantOrdersScreen() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'New' | 'Preparing' | 'Ready' | 'History'>('New');
  const [orders, setOrders] = useState<Models.Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const stores = await api.stores.myStores();
      if (stores.length > 0) {
        const storeId = stores[0].id;
        const fetchedOrders = await api.orders.storeOrders(storeId);
        setOrders(fetchedOrders.items);
      }
    } catch (e) {
      console.error('Failed to load merchant orders', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    setActionLoadingId(orderId);
    try {
      await api.orders.updateStatus(orderId, status);
      fetchOrders();
    } catch {
      Alert.alert('Status Error', 'Failed to update order status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'New') return order.status === 'PENDING' || order.status === 'CONFIRMED';
    if (activeTab === 'Preparing') return order.status === 'PREPARING';
    if (activeTab === 'Ready') return order.status === 'READY_FOR_PICKUP';
    if (activeTab === 'History')
      return ['PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].includes(order.status);
    return false;
  });

  const getTabCount = (tab: 'New' | 'Preparing' | 'Ready' | 'History') => {
    return orders.filter((order) => {
      if (tab === 'New') return order.status === 'PENDING' || order.status === 'CONFIRMED';
      if (tab === 'Preparing') return order.status === 'PREPARING';
      if (tab === 'Ready') return order.status === 'READY_FOR_PICKUP';
      if (tab === 'History')
        return ['PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].includes(order.status);
      return false;
    }).length;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Header
        title="Store orders"
        onBack={() => router.back()}
        rightAction={
          <Pressable accessibilityLabel="Refresh" onPress={fetchOrders} style={styles.refreshIconBtn} activeOpacity={0.8}>
            <MaterialIcons name="refresh" size={18} color={colors.text} />
          </Pressable>
        }
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.text}
          />
        }
      >
        {/* Status Filter Tab Matrix */}
        <View style={styles.tabMatrix}>
          {(['New', 'Preparing', 'Ready', 'History'] as const).map((tab) => {
            const isSelected = activeTab === tab;
            const count = getTabCount(tab);
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.8}
                style={[
                  styles.tabButton,
                  isSelected ? styles.tabButtonActive : styles.tabButtonInactive,
                ]}
              >
                <Text style={styles.tabText}>{tab}</Text>
                <View
                  style={[
                    styles.tabCounter,
                    { backgroundColor: isSelected ? colors.text : colors.accentSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabCounterText,
                      { color: isSelected ? colors.accentSoft : colors.text },
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={colors.text} />
            <Text style={styles.loadingText}>Loading your orders…</Text>
          </View>
        ) : filteredOrders.length === 0 ? (
          <Card bg={colors.surface} style={styles.emptyCard}>
            <MaterialIcons name="receipt-long" size={44} color={colors.text} />
            <Text style={styles.emptyTitle}>No {activeTab.toLowerCase()} orders here yet</Text>
            <Text style={styles.emptySub}>
              New orders will appear here as they arrive.
            </Text>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {filteredOrders.map((order) => {
              const isActioning = actionLoadingId === order.id;
              const itemCount = order.items?.length || 1;

              return (
                <Card key={order.id} bg={colors.surface} style={styles.orderCard}>
                  <Pressable
                    activeOpacity={0.9}
                    onPress={() => router.push(`/(merchant)/orders/${order.id}`)}
                  >
                    <View style={styles.cardHeader}>
                      <View>
                        <Text style={styles.orderTargetLabel}>Delivery address</Text>
                        <Text style={styles.orderIdText}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Text>
                      </View>
                      <Badge
                        label={order.status}
                        variant={
                          order.status === 'PENDING'
                            ? 'yellow'
                            : order.status === 'PREPARING'
                              ? 'yellow'
                              : 'green'
                        }
                      />
                    </View>

                    <View style={styles.orderSpecsRow}>
                      <View style={styles.orderSpecBox}>
                        <Text style={styles.orderSpecLabel}>Items</Text>
                        <Text style={styles.orderSpecVal}>{itemCount} Products</Text>
                      </View>
                      <View style={styles.orderSpecBox}>
                        <Text style={styles.orderSpecLabel}>Total</Text>
                        <Text style={styles.orderSpecVal}>₹{order.total}</Text>
                      </View>
                      <View style={styles.orderSpecBox}>
                        <Text style={styles.orderSpecLabel}>Status</Text>
                        <Text style={styles.orderSpecVal}>Preparing</Text>
                      </View>
                    </View>

                    <View style={styles.addressStrip}>
                      <Ionicons name="location-outline" size={14} color={colors.text} />
                      <Text style={styles.addressText} numberOfLines={1}>
                        {order.deliveryAddress || 'Indiranagar Local Delivery Corridor'}
                      </Text>
                    </View>

                    {/* Tap hint */}
                    <View style={styles.checklistHint}>
                      <Ionicons name="checkbox-outline" size={14} color={colors.secondaryText} />
                      <Text style={styles.checklistHintText}>
                        View items and packing checklist
                      </Text>
                    </View>

                    {/* Immediate Status Progression Buttons */}
                    <View style={{ marginTop: 12 }}>
                      {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                        <Button
                          title="Accept order"
                          onPress={() => handleUpdateStatus(order.id, 'PREPARING')}
                          loading={isActioning}
                          variant="yellow"
                          size="md"
                          fullWidth
                        />
                      )}

                      {order.status === 'PREPARING' && (
                        <Button
                          title="Ready for pickup"
                          onPress={() => handleUpdateStatus(order.id, 'READY_FOR_PICKUP')}
                          loading={isActioning}
                          variant="green"
                          size="md"
                          fullWidth
                        />
                      )}

                      {order.status === 'READY_FOR_PICKUP' && (
                        <Button
                          title="Confirm handover"
                          onPress={() => handleUpdateStatus(order.id, 'PICKED_UP')}
                          loading={isActioning}
                          variant="black"
                          size="md"
                          fullWidth
                        />
                      )}
                    </View>
                  </Pressable>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  refreshIconBtn: { borderRadius: 18,
    width: 44,
    height: 44,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  tabMatrix: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  tabButton: { borderRadius: 18,
    flex: 1,
    borderWidth: 0.5,
    borderColor: colors.separator,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 4,
  },
  tabButtonActive: {
    backgroundColor: colors.accentSoft,
    ...Shadows.sm,
  },
  tabButtonInactive: {
    backgroundColor: colors.surface,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  tabCounter: { borderRadius: 18,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  tabCounterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  centerLoading: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    gap: 12,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 20,
  },
  orderCard: {
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderTargetLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
  orderIdText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 1,
  },
  orderSpecsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  orderSpecBox: { borderRadius: 18,
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 0.5,
    borderColor: colors.separator,
    padding: 8,
  },
  orderSpecLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
  orderSpecVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  addressStrip: { borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.subtle,
    padding: 8,
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  addressText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text,
    flex: 1,
  },
  checklistHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 2,
  },
  checklistHintText: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
});
