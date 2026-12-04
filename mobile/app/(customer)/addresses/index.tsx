import { Sheet } from '@/components/ui/sheet';
import { Text, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
  Input,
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

export default function SavedAddressesScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Models.Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [label, setLabel] = useState('Home');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('560038');

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const data = await api.users.getAddresses();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load addresses:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddAddress = async () => {
    if (!streetAddress || !city || !pincode) {
      Alert.alert('Required Fields', 'Please fill in Street Address, City, and Pincode.');
      return;
    }
    setSaving(true);
    try {
      await api.users.addAddress({
        label,
        addressLine1: streetAddress,
        city,
        state,
        pincode,
        lat: 12.9716,
        lng: 77.5946,
        isDefault: addresses.length === 0,
      });
      setModalVisible(false);
      setStreetAddress('');
      fetchAddresses();
    } catch (e) {
      Alert.alert('Error', getErrorMessage(e) || 'Failed to save address.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    Alert.alert("Delete address", "Remove this saved address?", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.users.deleteAddress(id);
            fetchAddresses();
          } catch {
            Alert.alert('Error', 'Failed to delete address.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <Header
        title="Saved addresses"
        subtitle="Your places, ready for delivery"
        rightAction={
          <Pressable
            activeOpacity={0.8}
            onPress={() => setModalVisible(true)}
            style={[
              { borderRadius: 18,
                backgroundColor: colors.accentSoft,
                borderWidth: 0.5,
                borderColor: colors.separator,
                paddingHorizontal: 10,
                paddingVertical: 6,
                flexDirection: 'row',
                alignItems: 'center',
              },
              Shadows.sm,
            ]}
          >
            <MaterialIcons name="add" size={16} color={colors.text} />
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                marginLeft: 2,
                color: colors.text,
              }}
            >
              Add address
            </Text>
          </Pressable>
        }
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 40 }} />
        ) : addresses.length === 0 ? (
          <Card style={{ padding: 30, alignItems: 'center', marginTop: 20 }}>
            <MaterialIcons name="location-off" size={48} color={colors.text} />
            <Text
              style={{ fontSize: 16, fontWeight: '600', marginTop: 12 }}
            >
              Where should we deliver?
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.secondaryText,
                textAlign: 'center',
                marginTop: 4,
                marginBottom: 16,
                lineHeight: 20,
              }}
            >
              Save your home or work address for an easier checkout.
            </Text>
            <Pressable
              onPress={() => setModalVisible(true)}
              style={[
                { borderRadius: 18,
                  backgroundColor: colors.accentSoft,
                  borderWidth: 0.5,
                  borderColor: colors.separator,
                  paddingHorizontal: 20,
                  paddingVertical: 10,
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
                Add your first address
              </Text>
            </Pressable>
          </Card>
        ) : (
          <View style={{ gap: 12 }}>
            {addresses.map((addr) => (
              <Card key={addr.id} style={{ padding: 14 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialIcons
                      name={addr.label?.toLowerCase().includes('work') ? 'business' : 'home'}
                      size={18}
                      color={colors.text}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: colors.text,
                      }}
                    >
                      {addr.label || 'Home'}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    {addr.isDefault && <Badge label="Default" variant="green" />}
                    <Pressable accessibilityLabel="Delete address"
                      onPress={() => handleDeleteAddress(addr.id)}
                      style={{ borderRadius: 18,
                        padding: 5,
                        borderWidth: 0.5,
                        borderColor: colors.separator,
                        backgroundColor: colors.dangerSoft,
                      }}
                    >
                      <MaterialIcons name="delete-outline" size={16} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>

                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.secondaryText, marginTop: 2 }}>
                  {addr.addressLine1}
                </Text>
                <Text style={{ fontSize: 12, color: colors.secondaryText, marginTop: 1 }}>
                  {addr.city}, {addr.state || 'Karnataka'} - {addr.pincode}
                </Text>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Add Coordinates Modal */}
      <Sheet visible={modalVisible} title="Add delivery address" onClose={() => setModalVisible(false)}>
{/* Label Chips */}
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  marginBottom: 6,
                  color: colors.text,
                }}
              >
                Address label
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                {['Home', 'Work', 'Other'].map((l) => (
                  <Pressable
                    key={l}
                    onPress={() => setLabel(l)}
                    activeOpacity={0.8}
                    style={{ borderRadius: 18,
                      borderWidth: 0.5,
                      borderColor: colors.separator,
                      backgroundColor: label === l ? colors.accentSoft : colors.surface,
                      paddingHorizontal: 16,
                      paddingVertical: 7,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.text,
                      }}
                    >
                      {l}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Input
                label="Street address, apartment, or floor"
                value={streetAddress}
                onChangeText={setStreetAddress}
                placeholder="e.g. Flat 302, Palm Heights, 12th Main"
                leftIcon="location-on"
              />

              <Input
                label="City"
                value={city}
                onChangeText={setCity}
                placeholder="e.g. Bengaluru"
                leftIcon="location-city"
              />

              <Input
                label="Postal code"
                value={pincode}
                onChangeText={setPincode}
                placeholder="560038"
                keyboardType="numeric"
                leftIcon="pin"
              />

              <Button
                title={saving ? "Saving address…" : 'Save address'}
                onPress={handleAddAddress}
                loading={saving}
                variant="yellow"
                size="lg"
                fullWidth
                style={{ marginTop: 10 }}
              />
            
</Sheet>
    </SafeAreaView>
  );
}
