import { Text, TextInput, Pressable } from '@/components/ui';
import { useAppTheme, useThemedStyles } from '@/providers/theme-provider';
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
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SearchResultsScreen() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { q } = useLocalSearchParams();
  const initialQuery = Array.isArray(q) ? q[0] : q || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [products, setProducts] = useState<Models.Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [addedItems, setAddedItems] = useState<{ [key: string]: boolean }>({});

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

  const fetchResults = async (query: string) => {
    setLoading(true);
    try {
      const res = await api.products.search(query);
      const list = res;
      setProducts(list);
    } catch (e) {
      console.error(e);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults(initialQuery);
    refreshCart();
  }, [initialQuery]);

  const handleSearchSubmit = () => {
    fetchResults(searchQuery);
  };

  const handleAdd = async (id: string) => {
    setAddedItems((prev) => ({ ...prev, [id]: true }));
    try {
      await api.cart.addItem({ productId: id, quantity: 1 });
      await refreshCart();
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [id]: false }));
    }, 1200);
  };

  const renderProductItem = useCallback(
    ({ item: product }: { item: Models.Product }) => {
      const isAdded = !!addedItems[product.id];
      return (
        <Pressable
          style={styles.productCard}
          activeOpacity={0.85}
          onPress={() => router.push(`/(customer)/products/${product.id}`)}
        >
          <View style={styles.productImageFrame}>
            <Image
              source={{
                uri:
                  product.images?.[0] ||
                  'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=300',
              }}
              style={styles.productImage}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={150}
            />
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>
                {product.category?.name || 'Product'}
              </Text>
            </View>
          </View>

          <View style={styles.productDetails}>
            <Text style={styles.productName} numberOfLines={2}>
              {product.name}
            </Text>

            <View style={styles.priceRow}>
              <View>
                <Text style={styles.priceUnitLabel}>Total</Text>
                <Text style={styles.productPrice}>
                  ₹{Number(product.sellingPrice ?? 0).toFixed(0)}
                </Text>
              </View>

              <Pressable
                style={[styles.addBtn, isAdded && styles.addBtnSuccess]}
                onPress={(e) => {
                  e.stopPropagation();
                  handleAdd(product.id);
                }}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name={isAdded ? 'check' : 'add'}
                  size={18}
                  color={isAdded ? colors.text : colors.surface}
                />
              </Pressable>
            </View>
          </View>
        </Pressable>
      );
    },
    [addedItems, styles, colors, router],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Header
        title="Search results"
        subtitle="Find something you’ll love"
        onBack={() => router.back()}
        rightAction={
          <Pressable
            activeOpacity={0.8}
            style={styles.cartBtn}
            onPress={() => router.push('/(customer)/cart')}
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

      {/* Query Bar */}
      <View style={styles.queryBarWrapper}>
        <View style={styles.queryInputBox}>
          <MaterialIcons name="search" size={18} color={colors.text} />
          <TextInput
            style={styles.queryTextInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            placeholder="Search products or brands…"
            placeholderTextColor={colors.tertiaryText}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable accessibilityLabel="Close" onPress={() => setSearchQuery('')}>
              <MaterialIcons name="close" size={16} color={colors.text} />
            </Pressable>
          )}
        </View>
        <Pressable style={styles.filterBtn} onPress={handleSearchSubmit} activeOpacity={0.8}>
          <Text style={styles.filterBtnText}>Search</Text>
        </Pressable>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        renderItem={renderProductItem}
        windowSize={5}
        maxToRenderPerBatch={8}
        removeClippedSubviews={true}
        initialNumToRender={8}
        ListHeaderComponent={
          <>
            {/* Results Metadata Card */}
            <Card style={{ marginBottom: 16, padding: 14 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View>
                  <Text style={styles.resultsMetaLabel}>Search results</Text>
                  <Text style={styles.resultsQueryTitle}>
                    "{searchQuery || 'All products'}"
                  </Text>
                </View>
                <Badge label={`${products.length} SKUS FOUND`} variant="yellow" />
              </View>
            </Card>

            {/* Product Catalog Grid Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>matches</Text>
              <Text style={styles.sectionCount}>{products.length} products</Text>
            </View>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
          ) : (
            <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
              <MaterialIcons name="error-outline" size={32} color={colors.danger} />
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptySubtitle}>
                Try another search or explore a different store.
              </Text>
            </Card>
          )
        }
      />

      {/* Unified Bottom Nav */}
      <BottomNav currentTab="catalog" cartCount={cartCount} />
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cartBtn: { borderRadius: 18,
    width: 44,
    height: 44,
    backgroundColor: colors.accentSoft,
    borderWidth: 0.5,
    borderColor: colors.separator,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    ...Shadows.sm,
  },
  queryBarWrapper: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.separator,
  },
  queryInputBox: { borderRadius: 18,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 0.5,
    borderColor: colors.separator,
    paddingHorizontal: 10,
    gap: 8,
    height: 40,
  },
  queryTextInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  filterBtn: { borderRadius: 18,
    backgroundColor: colors.accentSoft,
    borderWidth: 0.5,
    borderColor: colors.separator,
    paddingHorizontal: 14,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
  },
  filterBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  resultsMetaLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    letterSpacing: 0,
  },
  resultsQueryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
  productCard: { borderRadius: 18,
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    ...Shadows.sm,
    overflow: 'hidden',
  },
  productImageFrame: {
    width: '100%',
    height: 110,
    backgroundColor: colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.separator,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: colors.text,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  categoryBadgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '600',
  },
  productDetails: {
    padding: 10,
  },
  productName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    minHeight: 32,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  priceUnitLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  addBtn: { borderRadius: 16,
    width: 44,
    height: 44,
    backgroundColor: colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.separator,
  },
  addBtnSuccess: {
    backgroundColor: colors.successSoft,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginTop: 10,
    letterSpacing: 0,
  },
  emptySubtitle: {
    fontSize: 12,
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
});
