import { Text, TextInput, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import { Card } from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import type * as Models from '@/types';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SearchIndexScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Models.Product[]>([]);
  const [stores, setStores] = useState<Models.StoreWithDistance[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  const refreshCart = async () => {
    try {
      const cart = await api.cart.get();
      if (cart?.items) {
        const count = cart.items.reduce((acc: number, i) => acc + (i.quantity || 1), 0);
        setCartCount(count);
      }
    } catch {
      /* ignore */
    }
  };

  const executeSearch = async (query: string) => {
    setLoading(true);
    try {
      const [prodsData, storesData] = await Promise.all([
        query.trim()
          ? api.products.search(query.trim()).catch(() => [])
          : api.products
              .list()
              .then((result) => result.items)
              .catch(() => []),
        api.stores.nearby(28.6139, 77.209, 25).catch(() => []),
      ]);

      const prodsList = prodsData;
      setProducts(prodsList);

      const allStores = storesData;
      if (query.trim()) {
        const q = query.toLowerCase();
        setStores(
          allStores.filter(
            (s) => s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q),
          ),
        );
      } else {
        setStores(allStores);
      }
    } catch (e) {
      console.error('Search error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeSearch('');
    refreshCart();
  }, []);

  const handleAddToCart = async (product: Models.Product) => {
    setAddingId(product.id);
    try {
      const storeId =
        product.inventory?.[0]?.storeId || (stores.length > 0 ? stores[0].id : undefined);
      await api.cart.addItem({ productId: product.id, quantity: 1, storeId: storeId });
      await refreshCart();
    } catch (e) {
      console.error('Failed to add to cart:', e);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>

      {/* Header with Search Bar */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderBottomWidth: 0.5,
          borderBottomColor: colors.separator,
          paddingHorizontal: 16,
          paddingVertical: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Pressable accessibilityLabel="Go back"
          onPress={() => router.back()}
          activeOpacity={0.8}
          style={[
            { borderRadius: 18,
              width: 36,
              height: 36,
              backgroundColor: colors.accentSoft,
              borderWidth: 0.5,
              borderColor: colors.separator,
              alignItems: 'center',
              justifyContent: 'center',
            },
            Shadows.sm,
          ]}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View
          style={[
            { borderRadius: 18,
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.surface,
              borderWidth: 0.5,
              borderColor: colors.separator,
              paddingHorizontal: 10,
              height: 40,
            },
            Shadows.sm,
          ]}
        >
          <MaterialIcons name="search" size={18} color={colors.text} />
          <TextInput
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              executeSearch(text);
            }}
            placeholder="Search products and shops…"
            placeholderTextColor={colors.tertiaryText}
            autoFocus
            style={{
              flex: 1,
              marginLeft: 8,
              fontSize: 14,
              fontWeight: '500',
              color: colors.text,
            }}
          />
          {searchQuery.length > 0 && (
            <Pressable accessibilityLabel="Close"
              onPress={() => {
                setSearchQuery('');
                executeSearch('');
              }}
            >
              <MaterialIcons name="close" size={16} color={colors.text} />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => router.push('/(customer)/cart')}
          activeOpacity={0.8}
          style={[
            { borderRadius: 18,
              width: 36,
              height: 36,
              backgroundColor: colors.surface,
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
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: cartCount > 0 ? 80 : 30 }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Matching Stores */}
            {stores.length > 0 && (
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: colors.text,
                    marginBottom: 10,
                  }}
                >
                  Nearby stores ({stores.length})
                </Text>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginHorizontal: -16, paddingHorizontal: 16 }}
                >
                  {stores.map((store) => (
                    <Pressable
                      key={store.id}
                      activeOpacity={0.9}
                      onPress={() => router.push(`/(customer)/stores/${store.id}`)}
                      style={[
                        { borderRadius: 18,
                          width: 170,
                          backgroundColor: colors.surface,
                          borderWidth: 0.5,
                          borderColor: colors.separator,
                          padding: 10,
                          marginRight: 10,
                        },
                        Shadows.sm,
                      ]}
                    >
                      <Image
                        source={{
                          uri:
                            store.imageUrl ||
                            store.imageUrl ||
                            'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
                        }}
                        style={{ borderRadius: 18,
                          width: '100%',
                          height: 80,
                          borderWidth: 0.5,
                          borderColor: colors.separator,
                          marginBottom: 8,
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          color: colors.text,
                        }}
                        numberOfLines={1}
                      >
                        {store.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1 }}>
                        12-18 mins · ₹0 Del
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Products Match */}
            <View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 10,
                }}
              >
                Products ({products.length})
              </Text>

              {products.length === 0 ? (
                <Card style={{ padding: 24, alignItems: 'center' }}>
                  <MaterialIcons name="search-off" size={40} color={colors.text} />
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      marginTop: 8,
                    }}
                  >
                    Nothing here just yet
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.secondaryText, textAlign: 'center', marginTop: 2 }}>
                    Try searching for groceries, dairy, or fresh produce keywords.
                  </Text>
                </Card>
              ) : (
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      style={{
                        width: '48%',
                        overflow: 'hidden',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Pressable
                        activeOpacity={0.9}
                        onPress={() => router.push(`/(customer)/products/${product.id}`)}
                      >
                        <View
                          style={{
                            height: 100,
                            borderBottomWidth: 0.5,
                            borderBottomColor: colors.separator,
                          }}
                        >
                          <Image
                            source={{
                              uri:
                                product.images?.[0] ||
                                'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
                            }}
                            style={{ width: '100%', height: '100%' }}
                          />
                        </View>

                        <View style={{ padding: 10 }}>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: '600',
                              color: colors.text,
                            }}
                            numberOfLines={1}
                          >
                            {product.name}
                          </Text>
                          <Text
                            style={{ fontSize: 12, fontWeight: '500', color: colors.secondaryText, marginTop: 1 }}
                            numberOfLines={1}
                          >
                            Per {product.unit || product.weight || 'pack'}
                          </Text>
                          <Text
                            style={{
                              fontSize: 17,
                              fontWeight: '600',
                              color: colors.text,
                              marginTop: 4,
                            }}
                          >
                            ₹{Number(product.sellingPrice || 0).toFixed(0)}
                          </Text>
                        </View>
                      </Pressable>

                      <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                        <Pressable
                          onPress={() => handleAddToCart(product)}
                          disabled={addingId === product.id}
                          activeOpacity={0.8}
                          style={[
                            { borderRadius: 18,
                              backgroundColor: colors.accentSoft,
                              borderWidth: 0.5,
                              borderColor: colors.separator,
                              paddingVertical: 7,
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexDirection: 'row',
                            },
                            Shadows.sm,
                          ]}
                        >
                          {addingId === product.id ? (
                            <ActivityIndicator size="small" color={colors.text} />
                          ) : (
                            <>
                              <MaterialIcons name="add" size={14} color={colors.text} />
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
                      </View>
                    </Card>
                  ))}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Floating Tote Bar */}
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
