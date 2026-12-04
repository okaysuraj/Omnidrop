import { Badge, BottomNav, Button, Card, Pressable, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';
import { useAppTheme } from '@/providers/theme-provider';
import type * as Models from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState, type ComponentProps } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const categoryIcons: ComponentProps<typeof Ionicons>['name'][] = ['leaf-outline', 'cafe-outline', 'nutrition-outline', 'pizza-outline', 'wine-outline', 'basket-outline'];
const fallbackCategories = ['Fresh produce', 'Bakery', 'Dairy & eggs', 'Snacks', 'Drinks'];

export default function CustomerHome() {
  const { colors, reduceMotion } = useAppTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [stores, setStores] = useState<Models.StoreWithDistance[]>([]);
  const [categories, setCategories] = useState<Models.Category[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [defaultAddress, setDefaultAddress] = useState<Models.Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'FAST' | 'TOP_RATED'>('ALL');

  const loadHomeData = useCallback(async () => {
    setError(false);
    try {
      const [addressData, catsData, cartData] = await Promise.all([
        api.users.getAddresses().catch(() => []),
        api.products.categories().catch(() => []),
        api.cart.get().catch(() => null),
      ]);
      const address = addressData.find(item => item.isDefault) ?? addressData[0] ?? null;
      setDefaultAddress(address);
      setCategories(catsData);
      setCartCount(cartData?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0);
      const nearby = await api.stores.nearby(address?.lat ?? 28.6139, address?.lng ?? 77.209, 25);
      setStores(nearby);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadHomeData(); }, [loadHomeData]));
  const filteredStores = stores.filter(store => filter === 'FAST'
    ? store.estimatedDeliveryMinutes > 0 && store.estimatedDeliveryMinutes <= 15
    : filter === 'TOP_RATED' ? Number(store.rating) >= 4.5 : true);

  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
    <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Pressable accessibilityLabel="Choose delivery address" onPress={() => router.push('/(customer)/addresses')} style={{ flex: 1, alignItems: 'flex-start' }}>
        <Text style={[Typography.caption, { color: colors.secondaryText, marginBottom: 4 }]}>Deliver to {defaultAddress?.label?.toLowerCase() ?? 'your neighborhood'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Ionicons name="location" size={17} color={colors.accent} />
          <Text numberOfLines={1} style={[Typography.headline, { flexShrink: 1 }]}>{defaultAddress?.addressLine1 ?? 'Choose your address'}</Text>
          <Ionicons name="chevron-down" size={15} color={colors.accent} />
        </View>
      </Pressable>
      <Pressable accessibilityLabel={`Shopping bag, ${cartCount} items`} onPress={() => router.push('/(customer)/cart')} style={{ width: 48, height: 48, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 24 }}>
        <Ionicons name="bag-handle-outline" size={22} color={colors.text} />
        {cartCount > 0 && <View style={{ position: 'absolute', top: -1, right: -2, minWidth: 19, paddingHorizontal: 4, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center' }}><Text style={{ fontSize: 11, lineHeight: 19, fontWeight: '600', color: colors.onAccent }}>{cartCount}</Text></View>}
      </Pressable>
    </View>

    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void loadHomeData(); }} tintColor={colors.accent} />}>
      <Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 8, marginBottom: 5 }]}>{user?.fullName ? `Hello, ${user.fullName.split(' ')[0]}` : 'A little closer to home'}</Text>
      <Text accessibilityRole="header" style={[Typography.largeTitle, { marginBottom: 20 }]}>Your neighborhood,{ '\n' }delivered.</Text>
      <Pressable accessibilityLabel="Search products and stores" onPress={() => router.push('/(customer)/search/global')} style={{ backgroundColor: colors.surface, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 24 }}>
        <Ionicons name="search-outline" size={21} color={colors.secondaryText} /><Text style={{ flex: 1, color: colors.secondaryText, fontSize: 15 }}>What can we bring you?</Text>
      </Pressable>

      <Card bg={colors.accentSoft} borderWidth={0} style={{ padding: 22, marginBottom: 30, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={[Typography.caption, { color: colors.accent, marginBottom: 8 }]}>Fresh finds, close by</Text>
            <Text style={[Typography.title, { marginBottom: 10 }]}>Good things.{ '\n' }Just around{ '\n' }the corner.</Text>
            <Text style={[Typography.footnote, { color: colors.secondaryText, marginBottom: 18 }]}>Everyday essentials from the local shops you love.</Text>
            <Button title="Explore nearby" size="sm" onPress={() => router.push('/(customer)/products')} style={{ alignSelf: 'flex-start' }} icon="arrow-forward" iconPosition="right" />
          </View>
          <View style={{ width: 100, height: 200, borderRadius: 50, overflow: 'hidden', backgroundColor: colors.surface }}>
            <Image source={{ uri: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=320&q=85' }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={reduceMotion ? 0 : 150} accessibilityLabel="Fresh seasonal fruit" />
          </View>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text accessibilityRole="header" style={Typography.title2}>Aisles to explore</Text>
        <Pressable onPress={() => router.push('/(customer)/category')}><Text style={{ color: colors.accent, fontSize: 14, fontWeight: '500' }}>See all</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24, marginBottom: 28 }} contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}>
        {(categories.length ? categories : fallbackCategories.map((name, index) => ({ id: `fallback-${index}`, name, imageUrl: undefined }))).map((category, index) => <Pressable key={category.id} onPress={() => router.push(category.id.startsWith('fallback-') ? '/(customer)/products' : { pathname: '/(customer)/products', params: { categoryId: category.id } })} style={{ width: 76, alignItems: 'center', justifyContent: 'flex-start', gap: 9 }}>
          <View style={{ width: 68, height: 68, borderRadius: 24, backgroundColor: index % 2 ? colors.surface : colors.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {category.imageUrl ? <Image source={{ uri: category.imageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : <Ionicons name={categoryIcons[index % categoryIcons.length]} size={28} color={colors.accent} />}
          </View><Text style={[Typography.caption, { textAlign: 'center' }]}>{category.name}</Text>
        </Pressable>)}
      </ScrollView>

      <Text accessibilityRole="header" style={[Typography.title2, { marginBottom: 6 }]}>Around the corner</Text>
      <Text style={[Typography.subhead, { color: colors.secondaryText, marginBottom: 16 }]}>Independent shops. Everyday favorites.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 20 }}>
        {([{ id: 'ALL', label: 'All stores' }, { id: 'FAST', label: 'Under 15 min' }, { id: 'TOP_RATED', label: 'Top rated' }] as const).map(option => <Pressable key={option.id} accessibilityRole="radio" accessibilityState={{ checked: filter === option.id }} onPress={() => setFilter(option.id)} style={{ paddingHorizontal: 16, paddingVertical: 11, borderRadius: 22, backgroundColor: filter === option.id ? colors.accent : colors.surface }}><Text style={{ fontSize: 14, fontWeight: '500', color: filter === option.id ? colors.onAccent : colors.secondaryText }}>{option.label}</Text></Pressable>)}
      </ScrollView>
      {loading ? <ActivityIndicator color={colors.accent} style={{ marginVertical: 40 }} /> : error ? <Card style={{ padding: 24, gap: 12 }}><Text style={Typography.headline}>We couldn’t load nearby stores</Text><Text style={{ color: colors.secondaryText }}>Check your connection and try again.</Text><Button title="Try again" onPress={() => { setLoading(true); void loadHomeData(); }} /></Card> : filteredStores.length ? <View style={{ gap: 18 }}>
        {filteredStores.map(store => <Card key={store.id} onPress={() => router.push(`/(customer)/stores/${store.id}`)} style={{ overflow: 'hidden' }}>
          <View style={{ height: 165, backgroundColor: colors.subtle }}>
            <Image source={{ uri: store.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=85' }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={reduceMotion ? 0 : 150} />
            <View style={{ position: 'absolute', top: 12, left: 12 }}><Badge label={store.isOpen ? 'Open now' : 'Closed'} variant={store.isOpen ? 'green' : 'white'} /></View>
          </View>
          <View style={{ padding: 18, gap: 7 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={[Typography.headline, { flex: 1 }]}>{store.name}</Text>{Number(store.rating) > 0 && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Ionicons name="star" size={14} color={colors.warning} /><Text style={Typography.footnote}>{Number(store.rating).toFixed(1)}</Text></View>}</View>
            <Text numberOfLines={1} style={[Typography.footnote, { color: colors.secondaryText }]}>{store.address}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}><Ionicons name="bicycle-outline" size={17} color={colors.accent} /><Text style={[Typography.footnote, { color: colors.accent }]}>{store.estimatedDeliveryMinutes > 0 ? `${store.estimatedDeliveryMinutes} min` : 'Shop this store'}{Number.isFinite(Number(store.distance)) ? ` · ${Number(store.distance).toFixed(1)} km away` : ''}</Text><Ionicons name="arrow-forward" size={17} color={colors.accent} style={{ marginLeft: 'auto' }} /></View>
          </View>
        </Card>)}
      </View> : <Card style={{ padding: 26, alignItems: 'center', gap: 12 }}><Ionicons name="storefront-outline" size={36} color={colors.accent} /><Text style={Typography.headline}>{filter === 'ALL' ? 'Find something you’ll love' : 'No stores match this filter'}</Text><Text style={{ textAlign: 'center', color: colors.secondaryText }}>{filter === 'ALL' ? 'Explore the collection or choose a delivery address to find local stores.' : 'Try all stores to see more of your neighborhood.'}</Text><Button title={filter === 'ALL' ? 'Browse products' : 'Show all stores'} onPress={() => filter === 'ALL' ? router.push('/(customer)/products') : setFilter('ALL')} /></Card>}
    </ScrollView>
    {cartCount > 0 && <View style={{ paddingHorizontal: 24, paddingBottom: 12, paddingTop: 8 }}><Button title={`View bag · ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} icon="bag-handle-outline" iconPosition="left" onPress={() => router.push('/(customer)/cart')} fullWidth /></View>}
    <BottomNav currentTab="home" cartCount={cartCount} />
  </SafeAreaView>;
}
