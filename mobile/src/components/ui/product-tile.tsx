import { Button, Card, Text } from '@/components/ui';
import { Typography } from '@/constants/theme';
import { useAppTheme } from '@/providers/theme-provider';
import type { Product } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Pressable } from './pressable';

export function ProductTile({ product, onAdd, adding = false }: { product: Product; onAdd: () => void; adding?: boolean }) {
  const { colors, reduceMotion } = useAppTheme();
  const router = useRouter();
  const price = Number(product.sellingPrice);
  const discounted = Number(product.mrp) > price;
  return <Card borderWidth={0} style={{ flex: 1, overflow: 'hidden' }}>
    <Pressable accessibilityLabel={`View ${product.name}`} onPress={() => router.push(`/(customer)/products/${product.id}`)} style={{ justifyContent: 'flex-start' }}>
      <View style={{ width: '100%', aspectRatio: 1.15, backgroundColor: colors.subtle, alignItems: 'center', justifyContent: 'center' }}>
        {product.images?.[0] ? <Image source={{ uri: product.images[0] }} style={{ width: '100%', height: '100%' }} contentFit="cover" cachePolicy="memory-disk" transition={reduceMotion ? 0 : 150} /> : <Ionicons name="basket-outline" size={38} color={colors.tertiaryText} />}
      </View>
      <View style={{ padding: 14, paddingBottom: 0, width: '100%' }}>
        <Text numberOfLines={2} style={[Typography.headline, { minHeight: 46 }]}>{product.name}</Text>
        <Text style={[Typography.footnote, { color: colors.secondaryText, marginTop: 3, marginBottom: 12 }]}>{product.weight || product.unit || 'Per item'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}><Text style={Typography.headline}>₹{price.toFixed(0)}</Text>{discounted && <Text style={[Typography.footnote, { color: colors.tertiaryText, textDecorationLine: 'line-through' }]}>₹{Number(product.mrp).toFixed(0)}</Text>}</View>
      </View>
    </Pressable>
    <View style={{ padding: 14, paddingTop: 12, marginTop: 'auto' }}><Button title="Add" icon="add" variant="secondary" size="sm" onPress={onAdd} loading={adding} fullWidth /></View>
  </Card>;
}
