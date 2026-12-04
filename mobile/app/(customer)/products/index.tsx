import { BottomNav, Button, Card, Header, Input, Pressable, Text } from '@/components/ui';
import { ProductTile } from '@/components/ui/product-tile';
import { Typography } from '@/constants/theme';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAppTheme } from '@/providers/theme-provider';
import type { Category, Product } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductDiscoveryScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 4 : width >= 650 ? 3 : 2;
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(categoryId ?? '');
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [addingIds, setAddingIds] = useState<Set<string>>(new Set());
  const refreshCart = async () => { try { const cart = await api.cart.get(); setCartCount(cart.items.reduce((sum, item) => sum + item.quantity, 0)); } catch { /* Keep the last known count. */ } };
  useEffect(() => { void api.products.categories().then(setCategories).catch(() => {}); void refreshCart(); }, []);
  useEffect(() => { setSelectedCategory(categoryId ?? ''); }, [categoryId]);
  useEffect(() => {
    let mounted = true;
    setLoading(true); setError(false);
    void api.products.list({ search: submittedQuery || undefined, categoryId: selectedCategory || undefined }).then(result => { if (mounted) setProducts(result.items); }).catch(() => { if (mounted) setError(true); }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [selectedCategory, submittedQuery, reload]);
  const addToBag = async (product: Product) => {
    if (addingIds.has(product.id)) return;
    setAddingIds(previous => new Set(previous).add(product.id));
    try { await api.cart.addItem({ productId: product.id, quantity: 1 }); await refreshCart(); } catch (err) { Alert.alert('Couldn’t add this item', getErrorMessage(err) || 'Please try again.'); } finally { setAddingIds(previous => { const next = new Set(previous); next.delete(product.id); return next; }); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
    <Header title="Browse" subtitle="Everyday favorites, close to home" showBack={false} rightAction={<Pressable accessibilityLabel={`Shopping bag, ${cartCount} items`} onPress={() => router.push('/(customer)/cart')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.accentSoft, alignItems: 'center' }}><Ionicons name="bag-handle-outline" size={22} color={colors.accent} /></Pressable>} />
    <View style={{ paddingHorizontal: 24, paddingTop: 12 }}><Input value={query} onChangeText={value => { setQuery(value); if (!value) setSubmittedQuery(''); }} placeholder="Find something good…" leftIcon="search-outline" rightIcon={query ? 'arrow-forward' : undefined} onRightIconPress={() => setSubmittedQuery(query.trim())} returnKeyType="search" onSubmitEditing={() => setSubmittedQuery(query.trim())} containerStyle={{ marginBottom: 16 }} /></View>
    <View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, gap: 8, paddingBottom: 18 }}>{[{ id: '', name: 'All products' }, ...categories].map(category => <Pressable key={category.id} accessibilityRole="radio" accessibilityState={{ checked: category.id === selectedCategory }} onPress={() => setSelectedCategory(category.id)} style={{ borderRadius: 22, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: selectedCategory === category.id ? colors.accent : colors.surface }}><Text style={{ fontSize: 14, fontWeight: '500', color: selectedCategory === category.id ? colors.onAccent : colors.secondaryText }}>{category.name}</Text></Pressable>)}</ScrollView></View>
    <FlatList key={columns} data={loading || error ? [] : products} numColumns={columns} keyExtractor={item => item.id} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }} columnWrapperStyle={{ gap: 14 }}
      renderItem={({ item }) => <View style={{ width: `${(100 - (columns - 1) * 4) / columns}%`, marginBottom: 14 }}><ProductTile product={item} onAdd={() => void addToBag(item)} adding={addingIds.has(item.id)} /></View>}
      ListHeaderComponent={!loading && !error && products.length ? <Text style={[Typography.footnote, { color: colors.secondaryText, marginBottom: 16 }]}>{products.length} local finds{selectedCategory ? ` · ${categories.find(category => category.id === selectedCategory)?.name ?? 'Selected aisle'}` : ''}</Text> : null}
      ListEmptyComponent={loading ? <ActivityIndicator color={colors.accent} style={{ marginVertical: 60 }} /> : <Card borderWidth={0} style={{ padding: 26, marginTop: 20, alignItems: 'center', gap: 14 }}><Ionicons name={error ? 'cloud-offline-outline' : 'basket-outline'} size={36} color={colors.accent} /><Text style={Typography.title2}>{error ? 'Couldn’t load products' : 'Nothing here just yet'}</Text><Text style={{ textAlign: 'center', color: colors.secondaryText }}>{error ? 'Check your connection and try again.' : 'Try another search or explore a different aisle.'}</Text><Button title={error ? 'Try again' : 'Explore all products'} onPress={() => error ? setReload(value => value + 1) : (setSelectedCategory(''), setQuery(''), setSubmittedQuery(''))} /></Card>} />
    {cartCount > 0 && <View style={{ paddingHorizontal: 24, paddingVertical: 12 }}><Button title={`View bag · ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} icon="bag-handle-outline" onPress={() => router.push('/(customer)/cart')} fullWidth /></View>}
    <BottomNav currentTab="catalog" cartCount={cartCount} />
  </SafeAreaView>;
}
