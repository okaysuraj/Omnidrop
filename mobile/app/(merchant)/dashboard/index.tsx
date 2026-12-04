import { Text, TextInput, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
} from '@/components/ui';
import type { AppColors } from '@/constants/theme';
import { useDashboardStyles } from '@/features/merchant/dashboard.styles';
import { useMerchantDashboard } from '@/features/merchant/use-merchant-dashboard';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MerchantDashboardScreen() {
  const { colors } = useAppTheme();
  const styles = useDashboardStyles();
  const {
    router,
    store,
    inventory,
    loading,
    refreshing,
    updatingId,
    searchQuery,
    setSearchQuery,
    fetchDashboardData,
    handleRefresh,
    handleUpdateStock,
    handleLogout,
    activeOrdersCount,
    totalRevenue,
    filteredInventory,
  } = useMerchantDashboard();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Header
        title={store?.name || 'MERCHANT HUB'}
        subtitle="Your store, at a glance"
        showBack={false}
        rightAction={
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Pressable
              onPress={() => router.push('/(merchant)/orders')}
              activeOpacity={0.8}
              style={styles.queueBtn}
            >
              <MaterialIcons name="receipt-long" size={18} color={colors.text} />
              {activeOrdersCount > 0 && (
                <View style={styles.queueBadge}>
                  <Text style={styles.queueBadgeText}>{activeOrdersCount}</Text>
                </View>
              )}
            </Pressable>

            <Pressable accessibilityLabel="Sign out" onPress={handleLogout} activeOpacity={0.8} style={styles.logoutBtn}>
              <MaterialIcons name="logout" size={16} color={colors.danger} />
            </Pressable>
          </View>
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
        {loading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={colors.text} />
            <Text style={styles.loadingText}>Loading your store…</Text>
          </View>
        ) : !store ? (
          <Card bg={colors.surface} style={styles.emptyCard}>
            <MaterialIcons name="store" size={48} color={colors.text} />
            <Text style={styles.emptyTitle}>Let’s set up your store</Text>
            <Text style={styles.emptySub}>
              Add your store in the merchant web portal to start selling to your neighborhood.
            </Text>
          </Card>
        ) : (
          <View style={{ gap: 16 }}>
            {/* Store Badge Banner */}
            <Card bg={colors.accentSoft} style={styles.storeBanner}>
              <View style={styles.storeBannerTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeNameText} numberOfLines={1}>
                    {store.name}
                  </Text>
                  <Text style={styles.storeAddressText}>📍 {store.address}</Text>
                </View>
                <Badge label="Verified store" variant="black" />
              </View>
              <View style={styles.bannerDivider} />
              <View style={styles.bannerBottomRow}>
                <Text style={styles.bannerMeta}>Your local storefront</Text>
                <Text style={styles.bannerMeta}>Your neighborhood store</Text>
              </View>
            </Card>

            {/* Quick Metrics Bento Matrix */}
            <View style={styles.metricsRow}>
              <View
                style={[
                  styles.metricCard,
                  {
                    backgroundColor:
                      activeOrdersCount > 0 ? colors.accentSoft : colors.surface,
                  },
                ]}
              >
                <Text style={styles.metricLabel}>Orders</Text>
                <Text style={styles.metricVal}>{activeOrdersCount}</Text>
                <Text style={styles.metricSub}>To prepare</Text>
              </View>

              <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
                <Text style={styles.metricLabel}>Sales</Text>
                <Text style={styles.metricVal}>₹{Math.round(totalRevenue)}</Text>
                <Text style={styles.metricSub}>Order value</Text>
              </View>

              <View style={[styles.metricCard, { backgroundColor: colors.surface }]}>
                <Text style={styles.metricLabel}>Products</Text>
                <Text style={styles.metricVal}>{inventory.length}</Text>
                <Text style={styles.metricSub}>In your store</Text>
              </View>
            </View>

            {/* Orders Fulfillment Station Shortcut */}
            <Button
              title={`View orders (${activeOrdersCount} pending)`}
              onPress={() => router.push('/(merchant)/orders')}
              variant="yellow"
              size="lg"
              fullWidth
            />

            {/* Shelf Inventory Management */}
            <View>
              <View style={styles.inventoryHeader}>
                <View>
                  <Text style={styles.inventoryTitle}>Inventory ({inventory.length})</Text>
                  <Text style={styles.inventorySub}>Keep your shelves up to date</Text>
                </View>
                <Pressable
                  onPress={fetchDashboardData}
                  activeOpacity={0.7}
                  style={styles.syncBtn}
                >
                  <Ionicons name="reload" size={13} color={colors.text} />
                  <Text style={styles.syncBtnText}>Refresh</Text>
                </Pressable>
              </View>

              {/* Quick SKU Search */}
              <View style={styles.searchBar}>
                <Ionicons name="search" size={16} color={colors.text} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Find a product…"
                  placeholderTextColor={colors.tertiaryText}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                    <Ionicons name="close-circle" size={16} color={colors.tertiaryText} />
                  </Pressable>
                )}
              </View>

              {filteredInventory.length === 0 ? (
                <Card bg={colors.surface} style={styles.emptyCard}>
                  <MaterialIcons name="inventory" size={36} color={colors.text} />
                  <Text style={styles.emptyTitle}>
                    {searchQuery ? "No matching products" : "Your shelves are waiting"}
                  </Text>
                  <Text style={styles.emptySub}>
                    {searchQuery
                      ? "Try another product name or clear your search."
                      : "Add products in the merchant web portal to get started."}
                  </Text>
                </Card>
              ) : (
                <View style={{ gap: 10 }}>
                  {filteredInventory.map((item, idx) => {
                    const prod = item.product;
                    const prodId = item.productId || item.product?.id || item.id;
                    const stock = item.stock ?? 0;
                    const price = item.priceOverride ?? prod?.sellingPrice ?? 0;
                    const isLowStock = stock <= 5;

                    return (
                      <Card
                        key={item.id || idx}
                        bg={colors.surface}
                        style={styles.itemCard}
                      >
                        <View style={styles.itemLeft}>
                          <Image
                            source={{
                              uri:
                                prod?.images?.[0] ||
                                'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=150',
                            }}
                            style={styles.itemThumb}
                            contentFit="cover"
                            cachePolicy="memory-disk"
                            transition={150}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.itemName} numberOfLines={1}>
                              {prod?.name || 'Product'}
                            </Text>
                            <View style={styles.itemMetaRow}>
                              <Text style={styles.itemPrice}>₹{Number(price).toFixed(2)}</Text>
                              <View
                                style={[
                                  styles.stockChip,
                                  isLowStock ? styles.stockChipLow : styles.stockChipOk,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.stockChipText,
                                    {
                                      color: isLowStock
                                        ? colors.danger
                                        : colors.text,
                                    },
                                  ]}
                                >
                                  {stock === 0
                                    ? 'OUT OF STOCK'
                                    : isLowStock
                                      ? `⚠️ ONLY ${stock} LEFT`
                                      : "Available"}
                                </Text>
                              </View>
                            </View>
                          </View>
                        </View>

                        {/* Stock Adjustment Stepper */}
                        <View
                          style={[
                            styles.stepperContainer,
                            stock === 0 ? { backgroundColor: colors.dangerSoft } : undefined,
                          ]}
                        >
                          <Pressable accessibilityLabel="Decrease quantity"
                            onPress={() => handleUpdateStock(item, -1)}
                            disabled={updatingId === prodId || stock === 0}
                            style={styles.stepperBtn}
                            activeOpacity={0.7}
                          >
                            <MaterialIcons
                              name="remove"
                              size={16}
                              color={stock === 0 ? colors.tertiaryText : colors.text}
                            />
                          </Pressable>

                          <View style={styles.stepperValueBox}>
                            {updatingId === prodId ? (
                              <ActivityIndicator size="small" color={colors.text} />
                            ) : (
                              <Text style={styles.stepperValueText}>{stock}</Text>
                            )}
                          </View>

                          <Pressable accessibilityLabel="Increase quantity"
                            onPress={() => handleUpdateStock(item, 1)}
                            disabled={updatingId === prodId}
                            style={styles.stepperBtn}
                            activeOpacity={0.7}
                          >
                            <MaterialIcons name="add" size={16} color={colors.text} />
                          </Pressable>
                        </View>
                      </Card>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
