import { Text, Pressable } from '@/components/ui';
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
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CategoryListScreen() {
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const [categories, setCategories] = useState<Models.Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const [data, cartData] = await Promise.all([
          api.products.categories(),
          api.cart.get().catch(() => null),
        ]);
        setCategories(data || []);
        if (cartData?.items) {
          const totalItems = cartData.items.reduce(
            (sum: number, item) => sum + (item.quantity || 1),
            0,
          );
          setCartCount(totalItems);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoading(false);
      }
    };
    loadCategories();
  }, []);

  const renderCategoryItem = useCallback(
    ({ item: category }: { item: Models.Category }) => (
      <Pressable
        style={styles.categoryCard}
        activeOpacity={0.85}
        onPress={() =>
          router.push({
            pathname: '/(customer)/products',
            params: { categoryId: category.id },
          })
        }
      >
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                category.imageUrl ||
                'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
            }}
            style={styles.categoryImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
          />
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>Explore</Text>
          </View>
        </View>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName} numberOfLines={1}>
            {category.name}
          </Text>
          <Text style={styles.exploreLabel}>Shop this aisle</Text>
        </View>
      </Pressable>
    ),
    [router, styles],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Header
        title="Categories"
        subtitle="Find your everyday favorites"
        onBack={() => router.back()}
        rightAction={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable accessibilityLabel="Search"
              activeOpacity={0.8}
              style={styles.headerBtn}
              onPress={() => router.push('/(customer)/search/global')}
            >
              <MaterialIcons name="search" size={18} color={colors.text} />
            </Pressable>
            <Pressable
              activeOpacity={0.8}
              style={[
                styles.headerBtn,
                { backgroundColor: colors.accentSoft, position: 'relative' },
              ]}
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
          </View>
        }
      />

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        renderItem={renderCategoryItem}
        windowSize={5}
        maxToRenderPerBatch={8}
        removeClippedSubviews={true}
        initialNumToRender={8}
        ListHeaderComponent={
          <>
            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.screenTitle}>Shop by category</Text>
              <Text style={styles.screenSubtitle}>Good things for every part of your day</Text>
            </View>

            {/* Promo Notice */}
            <Card bg={colors.accentSoft} style={{ marginBottom: 20, padding: 14 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <Badge label="Local delivery" variant="black" />
                <Text style={styles.noticeCode}>Local favorites</Text>
              </View>
              <Text style={styles.bannerTitle}>Shop close to home</Text>
              <Text style={styles.bannerSubtitle}>
                Discover the local shops that make your neighborhood yours.
              </Text>
            </Card>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
          ) : (
            <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
              <MaterialIcons name="inventory" size={32} color={colors.text} />
              <Text style={{ fontSize: 15, fontWeight: '600', marginTop: 8 }}>No categories available yet</Text>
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
  headerBtn: { borderRadius: 18,
    width: 44,
    height: 44,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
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
  titleSection: {
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: 34,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 2,
  },
  noticeCode: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 20,
  },
  categoryCard: { borderRadius: 18,
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.separator,
    ...Shadows.sm,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 100,
    backgroundColor: colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.separator,
    position: 'relative',
  },
  categoryImage: {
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
  categoryInfo: {
    padding: 10,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  exploreLabel: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.secondaryText,
    marginTop: 4,
  },
});
