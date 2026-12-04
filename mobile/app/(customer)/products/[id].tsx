import { Text, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type * as Models from '@/types';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductDetailsScreen() {
  const { colors } = useAppTheme();
  const { id, storeId } = useLocalSearchParams();
  const router = useRouter();
  const [product, setProduct] = useState<Models.Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Models.Product[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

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

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const [prodData, allProds] = await Promise.all([
          api.products.byId(id as string),
          api.products
            .list()
            .then((result) => result.items)
            .catch(() => []),
        ]);
        setProduct(prodData);

        const list = allProds;
        setRelatedProducts(list.filter((p) => p.id !== id).slice(0, 4));
        await refreshCart();
      } catch (err) {
        console.error('Failed to load product', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      let targetStoreId = (storeId as string) || product?.inventory?.[0]?.storeId;
      if (!targetStoreId) {
        const nearby = await api.stores.nearby(28.6139, 77.209, 25).catch(() => []);
        targetStoreId = Array.isArray(nearby) && nearby.length > 0 ? nearby[0].id : undefined;
      }
      if (!targetStoreId) {
        Alert.alert('Store Unavailable', 'No active fulfillment hub currently carries this SKU.');
        return;
      }
      await api.cart.addItem({ productId: product.id, quantity: quantity, storeId: targetStoreId });
      await refreshCart();
      Alert.alert('Manifest Updated', `${quantity}x ${product.name} queued in your tote.`);
    } catch (e) {
      Alert.alert(
        'Error',
        getErrorMessage(e) || getErrorMessage(e) || 'Failed to add item to tote.',
      );
    } finally {
      setAdding(false);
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

  if (!product) {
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
        <MaterialIcons name="inventory" size={48} color={colors.text} />
        <Text
          style={{ fontSize: 16, fontWeight: '600', marginTop: 12 }}
        >
          Product unavailable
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
          <Text style={{ fontWeight: '600', fontSize: 14, }}>
            Back to Browse
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const numPrice = Number(product.sellingPrice || 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header
        title="A closer look"
        subtitle={product.category?.name || 'Hyperlocal SKU'}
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

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Image Card */}
        <Card style={{ overflow: 'hidden', marginBottom: 16 }}>
          <View style={{ height: 260, position: 'relative' }}>
            <Image
              source={{
                uri:
                  product?.images?.[0] ||
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
              }}
              style={{ width: '100%', height: '100%' }}
            />
            <View style={{ position: 'absolute', top: 10, left: 10 }}>
              <Badge label={product.category?.name || 'Local find'} variant="yellow" />
            </View>
            <View style={{ position: 'absolute', top: 10, right: 10 }}>
              <Badge label="Local delivery" variant="green" />
            </View>
          </View>
        </Card>

        {/* Product Details Card */}
        <Card style={{ padding: 18, marginBottom: 16 }}>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '600',
              color: colors.text,
              letterSpacing: -0.3,
            }}
          >
            {product.name}
          </Text>

          <Text
            style={{
              fontSize: 12,
              fontWeight: '500',
              color: colors.secondaryText,
              marginTop: 4,
            }}
          >
            Per {product.unit || product.weight || 'pack'}
          </Text>

          {/* Pricing Row */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              marginTop: 12,
              marginBottom: 14,
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 28, fontWeight: '600', color: colors.text }}>
              ₹{numPrice.toFixed(0)}
            </Text>
            {product.mrp && Number(product.mrp) > numPrice && (
              <Text
                style={{
                  fontSize: 16,
                  color: colors.tertiaryText,
                  textDecorationLine: 'line-through',
                  fontWeight: '500',
                }}
              >
                ₹{Number(product.mrp).toFixed(0)}
              </Text>
            )}
            <Badge label="Available" variant="green" size="xs" />
          </View>

          {/* Description */}
          <View
            style={{ borderRadius: 18,
              backgroundColor: colors.subtle,
              borderWidth: 0.5,
              borderColor: colors.separator,
              padding: 12,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 14, color: colors.secondaryText, lineHeight: 22, fontWeight: '500' }}>
              {product.description ||
                'Find this item at a shop in your neighborhood.'}
            </Text>
          </View>

          {/* Guarantee Highlights */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <View
              style={{ borderRadius: 18,
                flex: 1,
                backgroundColor: colors.surface,
                borderWidth: 0.5,
                borderColor: colors.separator,
                padding: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.text,
                }}
              >
                To your doorstep
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1 }}>
                Local delivery
              </Text>
            </View>
            <View
              style={{ borderRadius: 18,
                flex: 1,
                backgroundColor: colors.surface,
                borderWidth: 0.5,
                borderColor: colors.separator,
                padding: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.text,
                }}
              >
                From your neighborhood
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1 }}>
                From a shop near you
              </Text>
            </View>
          </View>

          {/* Quantity Controls & Add to Cart */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {/* Stepper */}
            <View
              style={{ borderRadius: 18,
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 0.5,
                borderColor: colors.separator,
                backgroundColor: colors.surface,
              }}
            >
              <Pressable accessibilityLabel="Decrease quantity"
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ width: 38, height: 44, alignItems: 'center', justifyContent: 'center' }}
              >
                <MaterialIcons name="remove" size={18} color={colors.text} />
              </Pressable>
              <Text
                style={{
                  width: 32,
                  textAlign: 'center',
                  fontWeight: '600',
                  fontSize: 17,
                  color: colors.text,
                }}
              >
                {quantity}
              </Text>
              <Pressable accessibilityLabel="Increase quantity"
                onPress={() => setQuantity(quantity + 1)}
                style={{ width: 38, height: 44, alignItems: 'center', justifyContent: 'center' }}
              >
                <MaterialIcons name="add" size={18} color={colors.text} />
              </Pressable>
            </View>

            {/* Add Button */}
            <Pressable
              onPress={handleAddToCart}
              disabled={adding}
              activeOpacity={0.8}
              style={[
                { borderRadius: 18,
                  flex: 1,
                  backgroundColor: colors.accentSoft,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 44,
                  flexDirection: 'row',
                },
                Shadows.sm,
              ]}
            >
              {adding ? (
                <ActivityIndicator size="small" color={colors.text} />
              ) : (
                <>
                  <MaterialIcons
                    name="shopping-bag"
                    size={18}
                    color={colors.text}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: colors.text,
                    }}
                  >
                    Add • ₹{(numPrice * quantity).toFixed(0)}
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </Card>

        {/* Similar Shelf Items */}
        {relatedProducts.length > 0 && (
          <View>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 10,
              }}
            >
              You might also like
            </Text>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              {relatedProducts.map((item) => (
                <Card key={item.id} style={{ width: '48%', padding: 8, overflow: 'hidden' }}>
                  <Pressable
                    activeOpacity={0.85}
                    onPress={() => router.push(`/(customer)/products/${item.id}`)}
                  >
                    <View
                      style={{ borderRadius: 18,
                        height: 90,
                        borderWidth: 0.5,
                        borderColor: colors.separator,
                        marginBottom: 6,
                      }}
                    >
                      <Image
                        source={{
                          uri:
                            item.images?.[0] ||
                            'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
                        }}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.text,
                      }}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: colors.text,
                        marginTop: 2,
                      }}
                    >
                      ₹{Number(item.sellingPrice || 0).toFixed(0)}
                    </Text>
                  </Pressable>
                </Card>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
