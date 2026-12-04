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
import { Ionicons } from '@expo/vector-icons';
import Checkbox from 'expo-checkbox';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PackingItem {
  id: string;
  name: string;
  quantity: number;
  location: string;
  image: string;
  packed: boolean;
}

export default function PackingStatusScreen() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const orderId = id as string;

  const [order, setOrder] = useState<Models.Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [items, setItems] = useState<PackingItem[]>([]);

  useEffect(() => {
    if (orderId) {
      api.orders
        .byId(orderId)
        .then((data) => {
          setOrder(data);
          if (data.items) {
            setItems(
              data.items.map((item, idx: number) => ({
                id: item.id || `item-${idx}`,
                name: item.product?.name || item.name || 'Omnidrop SKU',
                quantity: item.quantity || 1,
                location: `BAY-${String.fromCharCode(65 + (idx % 4))} // AISLE ${String((idx % 8) + 1).padStart(2, '0')}`,
                image:
                  item.product?.images?.[0] ||
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200',
                packed: false,
              })),
            );
          }
        })
        .catch((e) => console.error(e))
        .finally(() => setLoading(false));
    }
  }, [orderId]);

  const toggleItemPacked = (itemId: string) => {
    setItems(items.map((item) => (item.id === itemId ? { ...item, packed: !item.packed } : item)));
  };

  const packAllItems = () => {
    setItems(items.map((item) => ({ ...item, packed: true })));
  };

  const packedCount = items.filter((i) => i.packed).length;
  const totalCount = items.length;
  const allPacked = totalCount > 0 && packedCount === totalCount;
  const progressPercent = totalCount > 0 ? (packedCount / totalCount) * 100 : 0;

  const handleMarkReady = async () => {
    setActionLoading(true);
    try {
      await api.orders.updateStatus(orderId, 'READY_FOR_PICKUP');
      setIsReady(true);
      Alert.alert('PACKING COMPLETE', 'Tote sealed and ready for autonomous runner pickup.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('PACKING ERROR', 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerLoading}>
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={styles.loadingText}>Loading order details…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Header
        title="Prepare order"
        onBack={() => router.back()}
        rightAction={
          <Badge
            label={order?.status || 'PACKING'}
            variant={order?.status === 'READY_FOR_PICKUP' ? 'green' : 'yellow'}
          />
        }
      />

      <ScrollView style={styles.mainContent} contentContainerStyle={styles.mainContentContainer}>
        {/* Order Header Card */}
        <Card bg={colors.surface} style={{ marginBottom: 16 }}>
          <View style={styles.orderTopRow}>
            <View>
              <Text style={styles.orderLabel}>Delivery address</Text>
              <Text style={styles.orderIdText}>#{orderId?.slice(0, 10).toUpperCase()}</Text>
            </View>
            <View style={styles.timerBadge}>
              <Ionicons name="time-outline" size={14} color={colors.text} />
              <Text style={styles.timerText}>Packing checklist</Text>
            </View>
          </View>

          {/* Packing Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Packing progress</Text>
              <Text style={styles.progressCount}>
                {packedCount} of {totalCount} packed
              </Text>
            </View>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>

          {/* Toggle ready switch */}
          <View style={styles.toggleRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.toggleTitle}>Ready for pickup</Text>
              <Text style={styles.toggleSubtitle}>
                Let your delivery partner know this order is ready
              </Text>
            </View>
            <Switch
              trackColor={{ false: colors.separator, true: colors.success }}
              thumbColor={colors.text}
              ios_backgroundColor={colors.separator}
              onValueChange={(val) => {
                if (val && allPacked) handleMarkReady();
              }}
              value={isReady || order?.status === 'READY_FOR_PICKUP'}
              disabled={!allPacked || order?.status === 'READY_FOR_PICKUP' || actionLoading}
            />
          </View>
        </Card>

        {/* Verification Checklist Card */}
        <Card bg={colors.surface} style={{ marginBottom: 20 }}>
          <View style={styles.checklistHeader}>
            <View>
              <Text style={styles.sectionHeaderTitle}>Packing checklist</Text>
              <Text style={styles.sectionSubtitle}>Check each item as you pack it</Text>
            </View>
            {!allPacked && totalCount > 0 && (
              <Pressable
                onPress={packAllItems}
                activeOpacity={0.8}
                style={styles.packAllBtn}
              >
                <Text style={styles.packAllBtnText}>Select all</Text>
              </Pressable>
            )}
            {allPacked && <Badge label="All packed" variant="green" />}
          </View>

          <View style={{ gap: 10 }}>
            {items.map((item) => {
              const isItemPacked = item.packed;
              return (
                <Pressable
                  key={item.id}
                  style={[styles.itemCard, isItemPacked && styles.itemCardPacked]}
                  onPress={() => toggleItemPacked(item.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.checkboxWrapper}>
                    <Checkbox
                      value={isItemPacked}
                      onValueChange={() => toggleItemPacked(item.id)}
                      color={isItemPacked ? colors.text : undefined}
                      style={styles.checkbox}
                    />
                  </View>

                  <View style={styles.itemImageContainer}>
                    {item.image ? (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.itemImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <Ionicons name="cube-outline" size={24} color={colors.text} />
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={[styles.itemName, isItemPacked && styles.itemNamePacked]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <View style={styles.qtyBadge}>
                        <Text style={styles.qtyText}>×{item.quantity}</Text>
                      </View>
                    </View>
                    <View style={styles.locationChip}>
                      <Ionicons name="scan-outline" size={11} color={colors.text} />
                      <Text style={styles.locationCode}>{item.location}</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Complete Packing Action */}
        <Button
          title={
            allPacked
              ? 'CONFIRM PACK & NOTIFY RUNNER ✓'
              : `CHECK ALL SKUs (${packedCount}/${totalCount} PACKED)`
          }
          variant={allPacked ? 'green' : 'black'}
          disabled={!allPacked || order?.status === 'READY_FOR_PICKUP'}
          loading={actionLoading}
          onPress={handleMarkReady}
          size="lg"
          fullWidth
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    gap: 12,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  mainContent: {
    flex: 1,
  },
  mainContentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    letterSpacing: 0,
  },
  orderIdText: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: -0.5,
  },
  timerBadge: { borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 0.5,
    borderColor: colors.separator,
    ...Shadows.sm,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  progressContainer: { borderRadius: 18,
    backgroundColor: colors.background,
    borderWidth: 0.5,
    borderColor: colors.separator,
    padding: 10,
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  progressCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  progressBarTrack: { borderRadius: 18,
    height: 8,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.success,
  },
  toggleRow: { borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.subtle,
    padding: 12,
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
  },
  toggleSubtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    marginTop: 2,
  },
  checklistHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.separator,
    paddingBottom: 12,
    marginBottom: 14,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 2,
  },
  packAllBtn: { borderRadius: 18,
    backgroundColor: colors.accentSoft,
    borderWidth: 0.5,
    borderColor: colors.separator,
    paddingHorizontal: 10,
    paddingVertical: 5,
    ...Shadows.sm,
  },
  packAllBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  itemCard: { borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    gap: 12,
  },
  itemCardPacked: {
    backgroundColor: colors.successSoft,
  },
  checkboxWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  itemImageContainer: { borderRadius: 24,
    width: 48,
    height: 48,
    backgroundColor: colors.background,
    borderWidth: 0.5,
    borderColor: colors.separator,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  itemNamePacked: {
    textDecorationLine: 'line-through',
    color: colors.secondaryText,
  },
  qtyBadge: {
    backgroundColor: colors.text,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationCode: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
});
