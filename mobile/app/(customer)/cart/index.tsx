import { Text, TextInput, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
} from '@/components/ui';
import { Shadows, type AppColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type * as Models from '@/types';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CartScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [cart, setCart] = useState<Models.Cart | null>(null);
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const data = await api.cart.get();
      setCart(data);
    } catch (e) {
      console.error('Failed to load cart', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (itemId: string, delta: number, currentQty: number) => {
    const newQty = Math.max(0, currentQty + delta);
    try {
      if (newQty === 0) {
        await api.cart.removeItem(itemId);
      } else {
        await api.cart.updateQuantity(itemId, newQty);
      }
      fetchCart();
    } catch (e) {
      console.error('Failed to update cart', e);
    }
  };

  const subtotal = Number(cart?.subtotal ?? 0);
  const deliveryThreshold = 199;
  const isFreeDelivery = subtotal >= deliveryThreshold;
  const amountToFreeDelivery = Math.max(0, deliveryThreshold - subtotal);
  const deliveryFee = Number(cart?.deliveryFee ?? (isFreeDelivery ? 0 : 25));
  const tax = Number(cart?.tax ?? 0);
  const discount = promoApplied ? promoDiscount : 0;
  const total = Math.max(0, subtotal + deliveryFee + tax - discount);

  const handleApplyPromo = async () => {
    if (!promo.trim()) return;
    setValidatingPromo(true);
    try {
      const res = await api.promotions.validate(promo.trim().toUpperCase(), subtotal);
      if (res && res.valid) {
        setPromoDiscount(Number(res.discount || 0));
        setPromoApplied(true);
        Alert.alert(
          "Promo applied",
          `Saved ₹${Number(res.discount || 0).toFixed(0)} on this order!`,
        );
      } else {
        setPromoApplied(false);
        setPromoDiscount(0);
        Alert.alert("Promo unavailable", 'This promo code is not applicable.');
      }
    } catch (e) {
      setPromoApplied(false);
      setPromoDiscount(0);
      Alert.alert(
        "Promo unavailable",
        getErrorMessage(e) || getErrorMessage(e) || 'Promo code could not be applied.',
      );
    } finally {
      setValidatingPromo(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header title="Your bag" subtitle="A few good things for your day" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
        ) : !cart?.items || cart.items.length === 0 ? (
          <Card style={{ padding: 32, alignItems: 'center', marginTop: 24 }}>
            <View
              style={[
                { borderRadius: 32,
                  width: 64,
                  height: 64,
                  backgroundColor: colors.accentSoft,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                },
                Shadows.sm,
              ]}
            >
              <MaterialIcons name="shopping-bag" size={32} color={colors.text} />
            </View>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
              }}
            >
              Your bag is waiting
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.secondaryText,
                textAlign: 'center',
                marginTop: 4,
                marginBottom: 18,
                lineHeight: 21,
              }}
            >
              Find your everyday favorites from the shops around you.
            </Text>
            <Pressable
              onPress={() => router.push('/(customer)/products')}
              style={[
                { borderRadius: 18,
                  backgroundColor: colors.accentSoft,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  paddingHorizontal: 20,
                  paddingVertical: 11,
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
                Explore products
              </Text>
            </Pressable>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {/* Free Delivery SLA Progress Strip */}
            <View
              style={[
                { borderRadius: 18,
                  backgroundColor: isFreeDelivery ? colors.successSoft : colors.warningSoft,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  padding: 12,
                },
                Shadows.sm,
              ]}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                >
                  {isFreeDelivery
                    ? 'Your delivery is on us'
                    : `Add ₹${amountToFreeDelivery.toFixed(0)} more for free delivery`}
                </Text>
                <Badge
                  label={isFreeDelivery ? 'QUALIFIED' : 'TARGET ₹199'}
                  variant={isFreeDelivery ? 'green' : 'yellow'}
                />
              </View>
              <View
                style={{ borderRadius: 18,
                  height: 6,
                  backgroundColor: colors.separator,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: `${Math.min(100, Math.round((subtotal / deliveryThreshold) * 100))}%`,
                    height: '100%',
                    backgroundColor: isFreeDelivery ? colors.successSoft : colors.accentSoft,
                  }}
                />
              </View>
            </View>

            {/* Manifest List */}
            <View style={{ gap: 10 }}>
              {cart.items.map((item) => (
                <Card
                  key={item.id}
                  style={{
                    padding: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View
                    style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}
                  >
                    <Image
                      source={{
                        uri:
                          item.product?.images?.[0] ||
                          'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200',
                      }}
                      style={{ borderRadius: 27,
                        width: 54,
                        height: 54,
                        borderWidth: 0.5,
                        borderColor: colors.separator,
                        marginRight: 10,
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '600',
                          color: colors.text,
                        }}
                        numberOfLines={1}
                      >
                        {item.product?.name || 'Product'}
                      </Text>
                      <Text
                        style={{ fontSize: 12, fontWeight: '500', color: colors.secondaryText, marginTop: 1 }}
                      >
                        Per {item.product?.unit || item.product?.weight || 'pack'}
                      </Text>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '600',
                          color: colors.text,
                          marginTop: 2,
                        }}
                      >
                        ₹{Number(item.effectivePrice ?? item.product?.sellingPrice ?? 0).toFixed(0)}
                      </Text>
                    </View>
                  </View>

                  
                  <View
                    style={{ borderRadius: 18,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 0.5,
                      borderColor: colors.separator,
                      backgroundColor: colors.subtle,
                    }}
                  >
                    <Pressable accessibilityLabel="Decrease quantity"
                      onPress={() => updateQuantity(item.id, -1, item.quantity)}
                      style={{
                        width: 30,
                        height: 30,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <MaterialIcons name="remove" size={16} color={colors.text} />
                    </Pressable>
                    <Text
                      style={{
                        width: 26,
                        textAlign: 'center',
                        fontWeight: '600',
                        fontSize: 15,
                        color: colors.text,
                      }}
                    >
                      {item.quantity}
                    </Text>
                    <Pressable accessibilityLabel="Increase quantity"
                      onPress={() => updateQuantity(item.id, 1, item.quantity)}
                      style={{
                        width: 30,
                        height: 30,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <MaterialIcons name="add" size={16} color={colors.text} />
                    </Pressable>
                  </View>
                </Card>
              ))}
            </View>

            {/* Add More Items Button */}
            <Pressable
              activeOpacity={0.8}
              onPress={() => router.push('/(customer)/products')}
              style={[
                { borderRadius: 18,
                  borderWidth: 0.5,
                  borderStyle: 'dashed',
                  borderColor: colors.separator,
                  backgroundColor: colors.surface,
                  paddingVertical: 10,
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                },
              ]}
            >
              <MaterialIcons
                name="add"
                size={16}
                color={colors.text}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 12,
                  color: colors.text,
                }}
              >
                Add a little more
              </Text>
            </Pressable>

            {/* Promo Voucher Box */}
            <Card style={{ padding: 12 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.secondaryText,
                  marginBottom: 6,
                }}
              >
                Have a promo code?
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={promo}
                  onChangeText={setPromo}
                  placeholder="e.g. OMNI50"
                  placeholderTextColor={colors.tertiaryText}
                  autoCapitalize="characters"
                  style={{ borderRadius: 18,
                    flex: 1,
                    backgroundColor: colors.surface,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    paddingHorizontal: 10,
                    height: 38,
                    fontSize: 14,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                />
                <Pressable
                  activeOpacity={0.8}
                  onPress={handleApplyPromo}
                  disabled={validatingPromo}
                  style={[
                    { borderRadius: 18,
                      backgroundColor: colors.accentSoft,
                      borderWidth: 0.5,
                      borderColor: colors.separator,
                      paddingHorizontal: 14,
                      justifyContent: 'center',
                    },
                    Shadows.sm,
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', }}>
                    {validatingPromo ? 'Checking...' : promoApplied ? 'Applied ✓' : 'Apply'}
                  </Text>
                </Pressable>
              </View>
            </Card>

            {/* Receipt Summary Ledger */}
            <Card style={{ padding: 16 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                  paddingBottom: 8,
                  borderBottomWidth: 0.5,
                  borderBottomColor: colors.separator,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                >
                  Order summary
                </Text>
                <Badge label="Applied" variant="green" />
              </View>

              <View style={{ gap: 7 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: colors.secondaryText }}>Subtotal</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                    ₹{subtotal.toFixed(0)}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: colors.secondaryText }}>
                    Delivery
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: deliveryFee === 0 ? colors.accent : colors.text,
                    }}
                  >
                    {deliveryFee === 0 ? "Free" : `₹${deliveryFee.toFixed(0)}`}
                  </Text>
                </View>

                {tax > 0 && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 14, fontWeight: '500', color: colors.secondaryText }}>
                      Taxes & fees
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                      ₹{tax.toFixed(0)}
                    </Text>
                  </View>
                )}

                {promoApplied && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 14, fontWeight: '500', color: colors.accent }}>
                      Promo savings
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.accent }}>
                      -₹{discount.toFixed(0)}
                    </Text>
                  </View>
                )}

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 8,
                    paddingTop: 8,
                    borderTopWidth: 0.5,
                    borderTopColor: colors.separator,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: colors.text,
                    }}
                  >
                    Total
                  </Text>
                  <Text style={{ fontSize: 22, fontWeight: '600', color: colors.text }}>
                    ₹{total.toFixed(0)}
                  </Text>
                </View>
              </View>

              <Button
                title="Continue to checkout"
                onPress={() => {
                  if (promoApplied && promo.trim()) {
                    router.push({
                      pathname: '/(customer)/checkout',
                      params: { promo: promo.trim().toUpperCase() },
                    });
                  } else {
                    router.push('/(customer)/checkout');
                  }
                }}
                variant="yellow"
                size="lg"
                fullWidth
                style={{ marginTop: 16 }}
              />
            </Card>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
