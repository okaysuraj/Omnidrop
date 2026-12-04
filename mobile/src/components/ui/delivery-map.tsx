import MapView, { Marker } from 'react-native-maps';
import type { DeliveryTask } from '@/types';
import { useAppTheme } from '@/providers/theme-provider';

export function DeliveryMap({ task }: { task: DeliveryTask }) {
  const { isDark } = useAppTheme();
  const pickup = { latitude: Number(task.pickupLat), longitude: Number(task.pickupLng) };
  const drop = { latitude: Number(task.dropLat), longitude: Number(task.dropLng) };
  return <MapView style={{ flex: 1 }} userInterfaceStyle={isDark ? 'dark' : 'light'} initialRegion={{
    ...pickup, latitudeDelta: 0.025, longitudeDelta: 0.025,
  }}>
    <Marker coordinate={pickup} title="Pickup store" description={task.order?.store?.name} />
    {task.dropLat != null && task.dropLng != null && <Marker coordinate={drop} title="Delivery address" pinColor="green" />}
  </MapView>;
}
