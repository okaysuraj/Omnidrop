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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CheckoutScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { promo } = useLocalSearchParams();
  const [instructions, setInstructions] = useState('');
  const [cart, setCart] = useState<Models.Cart | null>(null);
  const [addresses, setAddresses] = useState<Models.Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'WALLET' | 'COD'>('ONLINE');
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [promoCode, setPromoCode] = useState<string>(typeof promo === 'string' ? promo : '');
  const [promoDiscount, setPromoDiscount] = useState<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cartData, addressData, walletData] = await Promise.all([
          api.cart.get().catch(() => null),
          api.users.getAddresses().catch(() => []),
          api.wallet.get().catch(() => null),
        ]);
        setCart(cartData);
        const addrList = Array.isArray(addressData) ? addressData : [];
        setAddresses(addrList);
        if (addrList.length > 0) {
          const def = addrList.find((a) => a.isDefault) || addrList[0];
          setSelectedAddressId(def.id);
        }
        if (walletData?.balance !== undefined) {
          setWalletBalance(Number(walletData.balance));
        }

        if (promo && cartData?.subtotal) {
          try {
            const promoRes = await api.promotions.validate(
              promo.toString(),
              Number(cartData.subtotal),
            );
            if (promoRes?.valid) {
              setPromoDiscount(Number(promoRes.discount || 0));
            }
          } catch {
            /* ignore */
          }
        }
      } catch (e) {
        console.error('Failed to load checkout data', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [promo]);

  const handlePlaceOrder = async () => {
    if (!cart?.items || cart.items.length === 0) {
      Alert.alert('Empty Cart', "Your bag is empty.");
      return;
    }
    if (!selectedAddressId) {
      Alert.alert("Delivery address needed", 'Please select or add a delivery address to proceed.');
      return;
    }

    const orderTotal = Math.max(0, Number(cart.total ?? 0) - promoDiscount);
    if (paymentMethod === 'WALLET' && walletBalance < orderTotal) {
      Alert.alert(
        'Insufficient Balance',
        `Omni Wallet has ₹${walletBalance.toFixed(0)}, but order total is ₹${orderTotal.toFixed(0)}. Select Online or Cash on Delivery.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.orders.create({
        deliveryAddressId: selectedAddressId,
        deliveryInstructions: instructions,
        paymentMethod: paymentMethod,
        promotionCode: promoCode || undefined,
      });

      const orderId = order.id;
      if (orderId) {
        router.replace(`/(customer)/order/${orderId}`);
      } else {
        router.replace('/(customer)/orders');
      }
    } catch (e) {
      console.error('Failed to place order', e);
      Alert.alert('Order Failed', getErrorMessage(e) || 'Could not place order. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  const selectedAddr = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  const subtotal = Number(cart?.subtotal ?? 0);
  const deliveryFee = Number(cart?.deliveryFee ?? (subtotal >= 199 ? 0 : 25));
  const tax = Number(cart?.tax ?? 0);
  const total = Number(cart?.total ?? subtotal + deliveryFee + tax);
  const finalTotal = Math.max(0, total - promoDiscount);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header title="Checkout" subtitle="The last little details" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Destination Coordinates Card */}
        <Card style={{ padding: 16, marginBottom: 16 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialIcons
                name="location-on"
                size={18}
                color={colors.text}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  color: colors.text,
                }}
              >
                Delivery address
              </Text>
            </View>
            <Pressable onPress={() => router.push('/(customer)/addresses')}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  textDecorationLine: 'underline',
                  color: colors.text,
                }}
              >
                Change
              </Text>
            </Pressable>
          </View>

          {selectedAddr ? (
            <View
              style={{ borderRadius: 18,
                backgroundColor: colors.subtle,
                borderWidth: 0.5,
                borderColor: colors.separator,
                padding: 12,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: colors.text,
                  }}
                >
                  {selectedAddr.label || 'Home'}
                </Text>
                <Badge label="Default" variant="green" />
              </View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.secondaryText }}>
                {selectedAddr.addressLine1}
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 2 }}>
                {selectedAddr.city}, {selectedAddr.pincode || 'Bengaluru'}
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={() => router.push('/(customer)/addresses')}
              style={{ borderRadius: 18,
                borderWidth: 0.5,
                borderStyle: 'dashed',
                borderColor: colors.separator,
                padding: 14,
                alignItems: 'center',
                backgroundColor: colors.surface,
              }}
            >
              <Text
                style={{
                  fontWeight: '600',
                  fontSize: 14,
                  color: colors.text,
                }}
              >
                Add delivery address
              </Text>
            </Pressable>
          )}

          {/* Delivery Note */}
          <View style={{ marginTop: 12 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: colors.secondaryText,
                marginBottom: 4,
              }}
            >
              Delivery instructions (optional)
            </Text>
            <TextInput
              value={instructions}
              onChangeText={setInstructions}
              placeholder="e.g. Leave package with front desk / dial intercom 402"
              placeholderTextColor={colors.tertiaryText}
              style={{ borderRadius: 18,
                borderWidth: 0.5,
                borderColor: colors.separator,
                backgroundColor: colors.surface,
                paddingHorizontal: 10,
                paddingVertical: 8,
                fontSize: 14,
                color: colors.text,
              }}
            />
          </View>
        </Card>

        {/* 2. Payment Protocol Card */}
        <Card style={{ padding: 16, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <MaterialIcons
              name="payment"
              size={18}
              color={colors.text}
              style={{ marginRight: 4 }}
            />
            <Text
              style={{
                fontSize: 15,
                fontWeight: '600',
                color: colors.text,
              }}
            >
              Pay your way
            </Text>
          </View>

          <View style={{ gap: 8 }}>
            {[
              {
                id: 'ONLINE',
                title: '⚡ Instant Online',
                desc: 'UPI, Debit/Credit Card, NetBanking (Encrypted)',
              },
              {
                id: 'WALLET',
                title: `💳 Omni Wallet (₹${walletBalance.toFixed(0)})`,
                desc: 'One-tap instant deduction with zero bank redirect',
              },
              {
                id: 'COD',
                title: '💵 Cash On Delivery',
                desc: 'Doorstep cash or UPI QR scan on arrival',
              },
            ].map((method) => {
              const isSelected = paymentMethod === method.id;
              return (
                <Pressable
                  key={method.id}
                  onPress={() => setPaymentMethod(method.id as typeof paymentMethod)}
                  activeOpacity={0.8}
                  style={[
                    { borderRadius: 18,
                      borderWidth: 0.5,
                      borderColor: colors.separator,
                      backgroundColor: isSelected ? colors.accentSoft : colors.surface,
                      padding: 12,
                    },
                    isSelected ? Shadows.sm : undefined,
                  ]}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '600',
                        color: colors.text,
                      }}
                    >
                      {method.title}
                    </Text>
                    {isSelected && (
                      <MaterialIcons name="check-circle" size={18} color={colors.text} />
                    )}
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.secondaryText, marginTop: 2 }}>
                    {method.desc}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* 3. Order Final Ledger */}
        <Card style={{ padding: 16, marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 15,
              fontWeight: '600',
              color: colors.text,
              marginBottom: 10,
            }}
          >
            Order summary
          </Text>

          <View
            style={{
              gap: 6,
              borderBottomWidth: 0.5,
              borderBottomColor: colors.separator,
              paddingBottom: 10,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: colors.secondaryText }}>
                Items ({cart?.items?.length || 0})
              </Text>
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

            {promoDiscount > 0 && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: colors.accent }}>
                  Promo savings ({promoCode})
                </Text>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.accent }}>
                  -₹{promoDiscount.toFixed(0)}
                </Text>
              </View>
            )}
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontSize: 17,
                fontWeight: '600',
                color: colors.text,
              }}
            >
              Total
            </Text>
            <Text style={{ fontSize: 24, fontWeight: '600', color: colors.text }}>
              ₹{finalTotal.toFixed(0)}
            </Text>
          </View>

          <Button
            title={
              submitting
                ? "Placing order…"
                : `Place order · ₹${finalTotal.toFixed(0)}`
            }
            onPress={handlePlaceOrder}
            loading={submitting}
            variant="yellow"
            size="lg"
            fullWidth
            style={{ marginTop: 16 }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
