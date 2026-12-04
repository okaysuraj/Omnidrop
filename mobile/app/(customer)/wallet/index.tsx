import { Sheet } from '@/components/ui/sheet';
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
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WalletScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [wallet, setWallet] = useState<Models.WalletDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [topupAmount, setTopupAmount] = useState('500');
  const [processing, setProcessing] = useState(false);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const data = await api.wallet.get();
      setWallet(data);
    } catch (e) {
      console.error('Failed to load wallet', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleTopup = async () => {
    const amountNum = parseFloat(topupAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid top-up amount.');
      return;
    }
    setProcessing(true);
    try {
      await api.wallet.topup(amountNum);
      setModalVisible(false);
      Alert.alert('Balance Updated', `₹${amountNum.toFixed(0)} credited to your Omni Wallet!`);
      fetchWallet();
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e) || 'Failed to top up wallet.');
    } finally {
      setProcessing(false);
    }
  };

  const balance = Number(wallet?.balance ?? 0);
  const transactions = wallet?.transactions || [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header
        title="Omni Wallet"
        subtitle="Your balance, simply"
        rightAction={
          <Pressable accessibilityLabel="Refresh"
            activeOpacity={0.8}
            onPress={fetchWallet}
            style={[
              { borderRadius: 18,
                width: 36,
                height: 36,
                backgroundColor: colors.surface,
                borderWidth: 0.5,
                borderColor: colors.separator,
                alignItems: 'center',
                justifyContent: 'center',
              },
              Shadows.sm,
            ]}
          >
            <MaterialIcons name="refresh" size={20} color={colors.text} />
          </Pressable>
        }
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Available Balance Card */}
        <Card bg={colors.accentSoft} style={{ padding: 22, marginBottom: 16 }}>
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
              Available balance
            </Text>
            <Badge label="Omni Wallet" variant="black" />
          </View>

          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.text}
              style={{ marginVertical: 10 }}
            />
          ) : (
            <Text
              style={{
                fontSize: 36,
                fontWeight: '600',
                color: colors.text,
                letterSpacing: -1,
              }}
            >
              ₹{balance.toFixed(0)}
            </Text>
          )}

          <Text
            style={{
              fontSize: 12,
              fontWeight: '500',
              color: colors.text,
              marginTop: 4,
              marginBottom: 14,
            }}
          >
            A simpler way to pay for your neighborhood favorites.
          </Text>

          <Pressable
            activeOpacity={0.85}
            onPress={() => setModalVisible(true)}
            style={[
              { borderRadius: 18,
                backgroundColor: colors.text,
                borderWidth: 0.5,
                borderColor: colors.separator,
                paddingVertical: 10,
                paddingHorizontal: 16,
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
              },
              Shadows.sm,
            ]}
          >
            <MaterialIcons
              name="add"
              size={18}
              color={colors.accentSoft}
              style={{ marginRight: 4 }}
            />
            <Text
              style={{
                color: colors.accentSoft,
                fontWeight: '600',
                fontSize: 14,
              }}
            >
              Add money
            </Text>
          </Pressable>
        </Card>

        {/* Benefits Strip */}
        <Card style={{ padding: 14, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{ borderRadius: 18,
                width: 36,
                height: 36,
                backgroundColor: colors.successSoft,
                borderWidth: 0.5,
                borderColor: colors.separator,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 10,
              }}
            >
              <MaterialIcons name="bolt" size={20} color={colors.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: colors.text,
                }}
              >
                A little easier at checkout
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1, lineHeight: 18 }}>
                Choose Omni Wallet at checkout to pay with your available balance.
              </Text>
            </View>
          </View>
        </Card>

        {/* Transaction History */}
        <View style={{ marginBottom: 12 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
              marginBottom: 10,
            }}
          >
            Recent activity
          </Text>

          {loading ? (
            <ActivityIndicator size="small" color={colors.text} style={{ marginTop: 20 }} />
          ) : transactions.length === 0 ? (
            <Card style={{ padding: 24, alignItems: 'center' }}>
              <MaterialIcons name="receipt-long" size={36} color={colors.text} />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  marginTop: 8,
                }}
              >
                A fresh start
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryText, textAlign: 'center', marginTop: 2 }}>
                Add money to your wallet to get started.
              </Text>
            </Card>
          ) : (
            <View style={{ gap: 10 }}>
              {transactions.map((tx) => {
                const isCredit = tx.type === 'CREDIT';
                return (
                  <Card
                    key={tx.id}
                    style={{
                      padding: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1,
                        marginRight: 8,
                      }}
                    >
                      <View
                        style={{ borderRadius: 16,
                          width: 32,
                          height: 32,
                          backgroundColor: isCredit ? colors.successSoft : colors.dangerSoft,
                          borderWidth: 0.5,
                          borderColor: colors.separator,
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 10,
                        }}
                      >
                        <MaterialIcons
                          name={isCredit ? 'arrow-downward' : 'arrow-upward'}
                          size={16}
                          color={isCredit ? colors.text : colors.danger}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: '600',
                            color: colors.text,
                          }}
                          numberOfLines={1}
                        >
                          {tx.description || (isCredit ? 'Wallet Top-up' : 'Order Payment')}
                        </Text>
                        <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1 }}>
                          {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: isCredit ? colors.accent : colors.text,
                      }}
                    >
                      {isCredit ? '+' : '-'}₹{Number(tx.amount).toFixed(0)}
                    </Text>
                  </Card>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Top-up Modal */}
      <Sheet visible={modalVisible} title="Add money" onClose={() => setModalVisible(false)}>
<Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: colors.secondaryText,
                marginBottom: 8,
              }}
            >
              Choose an amount
            </Text>
<View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              {['200', '500', '1000', '2000'].map((amt) => (
                <Pressable
                  key={amt}
                  onPress={() => setTopupAmount(amt)}
                  activeOpacity={0.8}
                  style={{ borderRadius: 18,
                    flex: 1,
                    borderWidth: 0.5,
                    borderColor: colors.separator,
                    backgroundColor: topupAmount === amt ? colors.accentSoft : colors.surface,
                    paddingVertical: 8,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600' }}>₹{amt}</Text>
                </Pressable>
              ))}
            </View>
<TextInput
              value={topupAmount}
              onChangeText={setTopupAmount}
              keyboardType="numeric"
              placeholder="Enter custom amount"
              style={{ borderRadius: 18,
                backgroundColor: colors.surface,
                borderWidth: 0.5,
                borderColor: colors.separator,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 16,
              }}
            />
<Button
              title={
                processing ? "Adding money…" : `Add ₹${topupAmount || '0'}`
              }
              onPress={handleTopup}
              loading={processing}
              variant="yellow"
              size="lg"
              fullWidth
            />
</Sheet>
    </SafeAreaView>
  );
}
