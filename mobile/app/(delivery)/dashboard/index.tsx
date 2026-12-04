import { Text, Pressable } from '@/components/ui';
import { useAppTheme } from '@/providers/theme-provider';
import {
  Badge,
  Button,
  Card,
  Header,
} from '@/components/ui';
import type { AppColors } from '@/constants/theme';
import { useDashboardStyles } from '@/features/delivery/dashboard.styles';
import { useDeliveryDashboard } from '@/features/delivery/use-delivery-dashboard';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, RefreshControl, ScrollView, Switch, View } from 'react-native';
import { DeliveryMap } from '@/components/ui/delivery-map';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DeliveryDashboard() {
  const { colors } = useAppTheme();
  const styles = useDashboardStyles();
  const {
    activeTask,
    availableTasks,
    isAvailable,
    loading,
    refreshing,
    actionLoading,
    logout,
    user,
    loadData,
    handleRefresh,
    toggleAvailability,
    acceptTask,
    updateStatus,
  } = useDeliveryDashboard();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      
      <Header title="Your deliveries" showBack={false} rightAction={<Pressable accessibilityLabel="Sign out" onPress={logout} style={{ width: 44, alignItems: 'center' }}><Ionicons name="log-out-outline" size={22} color={colors.secondaryText} /></Pressable>} />
      <View style={{ paddingHorizontal: 24, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}><View style={{ flex: 1 }}><Text style={{ fontSize: 18, fontWeight: '600' }}>Hello, {user?.fullName?.split(' ')[0] ?? 'partner'}</Text><Text style={{ fontSize: 14, color: colors.secondaryText, marginTop: 3 }}>{isAvailable ? 'You’re online and ready to deliver' : 'Go online when you’re ready'}</Text></View><Switch accessibilityLabel="Available for deliveries" value={isAvailable} onValueChange={toggleAvailability} trackColor={{ false: colors.separator, true: colors.accent }} thumbColor={colors.surface} /></View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.text}
          />
        }
      >
        {loading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={colors.text} />
            <Text style={styles.loadingText}>Finding your deliveries…</Text>
          </View>
        ) : activeTask ? (
          <View style={{ gap: 16 }}>
            {/* Active Flight Mission Card */}
            <Card bg={colors.surface} style={styles.missionCard}>
              <View style={styles.missionHeader}>
                <View>
                  <Text style={styles.missionTag}>Current delivery</Text>
                  <Text style={styles.missionOrderId}>
                    Order #{activeTask.orderId?.slice(-8).toUpperCase()}
                  </Text>
                </View>
                <Badge
                  label={activeTask.status}
                  variant={activeTask.status === 'IN_TRANSIT' ? 'green' : 'yellow'}
                />
              </View>

              
              <View style={styles.waypointsContainer}>
                {/* Waypoint 1: Store Pickup */}
                <View style={styles.waypointBox}>
                  <View style={styles.waypointHeader}>
                    <View style={styles.waypointStepBadge}>
                      <Text style={styles.waypointStepNum}>1</Text>
                    </View>
                    <Text style={styles.waypointType}>Pick up from</Text>
                  </View>
                  <Text style={styles.waypointTitle}>
                    {activeTask.order?.store?.name || 'Local Store Hub'}
                  </Text>
                  <Text style={styles.waypointSub}>
                    {activeTask.order?.store?.address || 'Indiranagar 100ft Hub'}
                  </Text>
                </View>

                {/* Corridor Arrow */}
                <View style={styles.corridorConnector}>
                  <View style={styles.connectorLine} />
                  <Ionicons name="arrow-down" size={16} color={colors.text} />
                  <View style={styles.connectorLine} />
                </View>

                {/* Waypoint 2: Customer Doorstep */}
                <View style={[styles.waypointBox, { backgroundColor: colors.warningSoft }]}>
                  <View style={styles.waypointHeader}>
                    <View
                      style={[styles.waypointStepBadge, { backgroundColor: colors.accentSoft }]}
                    >
                      <Text style={styles.waypointStepNum}>2</Text>
                    </View>
                    <Text style={styles.waypointType}>Deliver to</Text>
                  </View>
                  <Text style={styles.waypointTitle}>
                    {activeTask.order?.deliveryAddress || "Delivery address"}
                  </Text>
                  <Text style={styles.waypointSub}>
                    Recipient: {activeTask.order?.user?.fullName || 'Omnidrop Customer'}
                  </Text>
                </View>
              </View>

              {/* Embedded GPS Radar Map View */}
              <View style={styles.mapContainer}>
                <DeliveryMap task={activeTask} />
                <View style={styles.mapTelemetryOverlay}>
                  <Text style={styles.mapTelemetryText}>Location sharing during delivery</Text>
                </View>
              </View>

              {/* Action Pipeline */}
              <View style={{ marginTop: 16 }}>
                {activeTask.status === 'ACCEPTED' && (
                  <Button
                    title="Confirm pickup"
                    onPress={() => updateStatus(activeTask.id, 'PICKED_UP')}
                    loading={actionLoading}
                    variant="yellow"
                    size="lg"
                    fullWidth
                  />
                )}
                {activeTask.status === 'PICKED_UP' && (
                  <Button
                    title="Start delivery"
                    onPress={() => updateStatus(activeTask.id, 'IN_TRANSIT')}
                    loading={actionLoading}
                    variant="black"
                    size="lg"
                    fullWidth
                  />
                )}
                {activeTask.status === 'IN_TRANSIT' && (
                  <Button
                    title="Mark as delivered"
                    onPress={() => updateStatus(activeTask.id, 'DELIVERED')}
                    loading={actionLoading}
                    variant="green"
                    size="lg"
                    fullWidth
                  />
                )}
              </View>
            </Card>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {/* Radar Standby Hero */}
            <Card bg={isAvailable ? colors.accentSoft : colors.surface} style={styles.idleHero}>
              <View style={styles.radarIconWrap}>
                <Ionicons
                  name={isAvailable ? 'radio-outline' : 'power-outline'}
                  size={36}
                  color={colors.text}
                />
              </View>
              <Text style={styles.idleTitle}>
                {isAvailable
                  ? 'Ready for your next delivery'
                  : 'OFF DUTY · PILOT ON STANDBY'}
              </Text>
              <Text style={styles.idleSub}>
                {isAvailable
                  ? "You’re online. Check available deliveries below."
                  : "Go online when you’re ready to receive delivery requests."}
              </Text>
            </Card>

            {/* Radar Available Missions */}
            <View>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.sectionTitle}>
                    Available deliveries ({availableTasks.length})
                  </Text>
                  <Badge label="Explore" variant="yellow" />
                </View>
                <Pressable onPress={loadData} activeOpacity={0.7} style={styles.refreshBtn}>
                  <Ionicons name="reload" size={14} color={colors.text} />
                  <Text style={styles.refreshBtnText}>Refresh</Text>
                </Pressable>
              </View>

              {availableTasks.length === 0 ? (
                <Card bg={colors.surface} style={styles.emptyCard}>
                  <Ionicons name="file-tray-outline" size={32} color={colors.tertiaryText} />
                  <Text style={styles.emptyTitle}>You’re all caught up</Text>
                  <Text style={styles.emptySub}>
                    Pull to refresh to check for new deliveries.
                  </Text>
                </Card>
              ) : (
                <View style={{ gap: 12 }}>
                  {availableTasks.map((task) => {
                    const bounty = Math.round((task.order?.deliveryFee || 45) * 0.85);
                    return (
                      <Card key={task.id} bg={colors.surface} style={styles.taskCard}>
                        <View style={styles.taskHeader}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.taskStore}>
                              {task.order?.store?.name || 'Local Store Hub'}
                            </Text>
                            <Text style={styles.taskSub}>
                              {task.order?.store?.address || 'Indiranagar corridor'}
                            </Text>
                          </View>
                          <Badge label={`+₹${bounty} BOUNTY`} variant="green" />
                        </View>

                        <View style={styles.taskDivider} />

                        <View style={styles.taskDetails}>
                          <View style={styles.detailRow}>
                            <Ionicons
                              name="location-outline"
                              size={14}
                              color={colors.text}
                            />
                            <Text style={styles.detailText} numberOfLines={1}>
                              Deliver to: {task.order?.deliveryAddress || 'Neighborhood Corridor'}
                            </Text>
                          </View>
                          <View style={styles.detailRow}>
                            <Ionicons name="cube-outline" size={14} color={colors.secondaryText} />
                            <Text style={styles.detailSub}>
                              Order #{task.orderId?.slice(-6).toUpperCase()} · VALUE ₹
                              {task.order?.total || 0}
                            </Text>
                          </View>
                        </View>

                        <Button
                          title="Accept delivery"
                          onPress={() => acceptTask(task.id)}
                          loading={actionLoading}
                          variant="yellow"
                          size="md"
                          fullWidth
                        />
                      </Card>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
