import { Text, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import type * as Models from '@/types';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StoreDetailsScreen() {
  const { colors } = useAppTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const storeId = id as string;
  const [store, setStore] = useState<Models.Store | null>(null);
  const [inventory, setInventory] = useState<Models.InventoryItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);

  const refreshCart = async () => {
    try {
      const cart = await api.cart.get();
      if (cart?.items) {
        const count = cart.items.reduce((acc: number, item) => acc + (item.quantity || 1), 0);
        setCartCount(count);
      }
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    const fetchStoreDetails = async () => {
      try {
        const [storeData, invData] = await Promise.all([
          api.stores.byId(storeId).catch(() => null),
          api.inventory.byStore(storeId).catch(() => []),
        ]);
        setStore(storeData);

        setInventory(invData);
        await refreshCart();
      } catch (err) {
        console.error('Failed to load store details:', err);
      } finally {
        setLoading(false);
      }
    };
    if (storeId) fetchStoreDetails();
  }, [storeId]);

  const handleAddToCart = async (item: Models.InventoryItem) => {
    const prodId = item.productId || item.id || item.product?.id;
    if (!prodId) return;
    setAddingId(prodId);
    try {
      await api.cart.addItem({ productId: prodId, quantity: 1, storeId: storeId });
      await refreshCart();
    } catch (e) {
      console.error('Failed to add to cart:', e);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (!store) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <MaterialIcons name="store" size={48} color={colors.text} />
        <Text
          style={{ fontSize: 16, fontWeight: '600', marginTop: 12 }}
        >
          Store unavailable
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[
            { borderRadius: 18,
              backgroundColor: colors.accentSoft,
              borderWidth: 0.5,
              borderColor: colors.separator,
              paddingHorizontal: 20,
              paddingVertical: 10,
              marginTop: 16,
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
            Go back
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>

      {/* Header */}
      <Header
        title={store.name}
        subtitle="Your neighborhood store"
        rightAction={
          <Pressable
            activeOpacity={0.8}
            onPress={() => router.push('/(customer)/cart')}
            style={[
              { borderRadius: 18,
                width: 36,
                height: 36,
                backgroundColor: colors.accentSoft,
                borderWidth: 0.5,
                borderColor: colors.separator,
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              },
              Shadows.sm,
            ]}
          >
            <MaterialIcons name="shopping-bag" size={18} color={colors.text} />
            {cartCount > 0 && (
              <View
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  backgroundColor: colors.text,
                  minWidth: 16,
                  height: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 2,
                }}
              >
                <Text style={{ color: colors.accentSoft, fontSize: 12, fontWeight: '600' }}>
                  {cartCount}
                </Text>
              </View>
            )}
          </Pressable>
        }
      />

      <FlatList
        data={inventory}
        keyExtractor={(item, index) => item.id || item.productId || String(index)}
        contentContainerStyle={{ padding: 24, paddingBottom: cartCount > 0 ? 80 : 30 }}
        showsVerticalScrollIndicator={false}
        windowSize={5}
        maxToRenderPerBatch={8}
        initialNumToRender={6}
        removeClippedSubviews={true}
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            {/* Store Profile Card */}
            <Card style={{ overflow: 'hidden', marginBottom: 16 }}>
              <View
                style={{
                  height: 140,
                  position: 'relative',
                  borderBottomWidth: 0.5,
                  borderBottomColor: colors.separator,
                }}
              >
                <Image
                  source={{
                    uri:
                      store?.imageUrl ||
                      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
                  }}
                  style={{ width: '100%', height: '100%' }}
                />
                <View style={{ position: 'absolute', top: 8, left: 8 }}>
                  <Badge label="Verified store" variant="green" />
                </View>
                <View style={{ position: 'absolute', top: 8, right: 8 }}>
                  <Badge label="Local delivery" variant="yellow" />
                </View>
              </View>

              <View style={{ padding: 14 }}>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                >
                  {store.name}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '600', color: colors.secondaryText, marginTop: 2 }}>
                  📍 {store.address || 'Your neighborhood'}
                </Text>

                {/* Tri-stat Bar */}
                <View
                  style={{ borderRadius: 18,
                    flexDirection: 'row',
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    backgroundColor: colors.subtle,
                    marginTop: 12,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      alignItems: 'center',
                      borderRightWidth: 0.5,
                      borderRightColor: colors.separator,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.secondaryText,
                      }}
                    >
                      Rating
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: colors.text,
                        marginTop: 1,
                      }}
                    >
                      ⭐ {store.rating ? Number(store.rating).toFixed(1) : 'New'}
                    </Text>
                  </View>

                  <View
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      alignItems: 'center',
                      borderRightWidth: 0.5,
                      borderRightColor: colors.separator,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.secondaryText,
                      }}
                    >
                      Delivery
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: colors.text,
                        marginTop: 1,
                      }}
                    >
                      Nearby
                    </Text>
                  </View>

                  <View style={{ flex: 1, paddingVertical: 8, alignItems: 'center' }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.secondaryText,
                      }}
                    >
                      Delivery
                    </Text>
                    <Text
                      style={{ fontSize: 15, fontWeight: '600', color: colors.accent, marginTop: 1 }}
                    >
                      At checkout
                    </Text>
                  </View>
                </View>
              </View>
            </Card>

            {/* Shelf Inventory Header */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '600',
                  color: colors.text,
                }}
              >
                In this store ({inventory.length})
              </Text>
              <Badge label="Available now" variant="green" />
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const prod = item.product;
          const price = item.priceOverride ?? prod?.sellingPrice ?? 0;
          const prodId = item.productId || item.id;

          return (
            <Card
              style={{
                padding: 12,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <Pressable
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: '/(customer)/products/[id]',
                    params: { id: prodId, storeId },
                  })
                }
                style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}
              >
                <Image
                  source={{
                    uri:
                      prod?.images?.[0] ||
                      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200',
                  }}
                  style={{ borderRadius: 29,
                    width: 58,
                    height: 58,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    marginRight: 10,
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: colors.text,
                    }}
                    numberOfLines={1}
                  >
                    {prod?.name}
                  </Text>
                  <Text
                    style={{ fontSize: 12, fontWeight: '500', color: colors.secondaryText, marginTop: 1 }}
                    numberOfLines={1}
                  >
                    Per {prod?.unit || prod?.weight || 'pack'} · In Stock ({item.stock ?? 50})
                  </Text>
                  <Text
                    style={{
                      fontSize: 17,
                      fontWeight: '600',
                      color: colors.text,
                      marginTop: 3,
                    }}
                  >
                    ₹{Number(price).toFixed(0)}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => handleAddToCart(item)}
                disabled={addingId === prodId}
                activeOpacity={0.8}
                style={[
                  { borderRadius: 18,
                    backgroundColor: colors.accentSoft,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                  },
                  Shadows.sm,
                ]}
              >
                {addingId === prodId ? (
                  <ActivityIndicator size="small" color={colors.text} />
                ) : (
                  <>
                    <MaterialIcons name="add" size={16} color={colors.text} />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.text,
                        marginLeft: 2,
                      }}
                    >
                      Add
                    </Text>
                  </>
                )}
              </Pressable>
            </Card>
          );
        }}
      />

      {/* Floating Bottom Tote Banner */}
      {cartCount > 0 && (
        <View style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
          <Pressable
            activeOpacity={0.9}
            onPress={() => router.push('/(customer)/cart')}
            style={[
              { borderRadius: 18,
                backgroundColor: colors.accentSoft,
                borderWidth: 0.5,
                borderColor: colors.separator,
                paddingVertical: 10,
                paddingHorizontal: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              },
              Shadows.md,
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  backgroundColor: colors.text,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  marginRight: 8,
                }}
              >
                <Text style={{ color: colors.accentSoft, fontWeight: '600', fontSize: 12 }}>
                  {cartCount} items
                </Text>
              </View>
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 12,
                  color: colors.text,
                }}
              >
                Your bag
              </Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 12,
                  color: colors.text,
                  marginRight: 4,
                }}
              >
                Review
              </Text>
              <MaterialIcons name="arrow-forward" size={15} color={colors.text} />
            </View>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
