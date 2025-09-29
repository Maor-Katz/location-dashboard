import { useEffect, useState } from "react";
import {FlatList, RefreshControl, View, Text, StyleSheet, TouchableOpacity} from "react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocationStore } from "@/store/locations";
import { LocationItem } from "@/components/LocationItem";
import { startTracking, stopTracking, ensurePermissions } from "@/lib/location";
import { useSettingsStore } from "@/store/settings";
import { Ionicons } from "@expo/vector-icons";

export default function Index() {
  const { locations, loadFromStorage, clearAll } = useLocationStore();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { isTracking } = useSettingsStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFromStorage();
    setRefreshing(false);
  };

  const onTrackingChange = async () => {
      if (isTracking) {
          await stopTracking();
      } else {
          const ok = await ensurePermissions();
          if (ok) await startTracking();
      }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Link href="/settings" style={styles.settingsButton}>
            <View style={{flexDirection: "row", alignItems: "center"}}>
              <Ionicons name="settings-outline" size={18} color="#1e90ff" />
              <Text style={[styles.settingsText, {marginLeft: 6}]}>Settings</Text>
            </View>
          </Link>
          <TouchableOpacity
            style={[styles.trackingButton, isTracking ? styles.stopBtn : styles.startBtn]}
            onPress={onTrackingChange}
            activeOpacity={0.8}
          >
            <Text style={styles.trackingButtonText}>
              {isTracking ? "Stop Tracking" : "Start Tracking"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearButton} onPress={clearAll} activeOpacity={0.8}>
            <Ionicons name="trash-outline" size={20} color="#e74c3c" />
          </TouchableOpacity>
        </View>

        <FlatList
          contentContainerStyle={locations.length === 0 ? styles.listEmptyContainer : undefined}
          data={locations}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <LocationItem loc={item} />
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No locations yet. Press "Start Tracking".</Text>}
          style={styles.list}
        />
      </View>
    </SafeAreaView>
  );

}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  settingsButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  settingsText: {
    color: "#1e90ff",
    fontWeight: "600",
    fontSize: 16,
  },
  trackingButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    elevation: 3
  },
  trackingButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  startBtn: {
    backgroundColor: "#2ecc71",
    shadowColor: "#27ae60",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  stopBtn: {
    backgroundColor: "#e74c3c",
    shadowColor: "#c0392b",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  clearButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    flex: 1,
    marginBottom: 20,
  },
  listEmptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    fontSize: 16,
  },
});