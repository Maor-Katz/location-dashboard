import { useState } from "react";
import { View, Alert, StyleSheet } from "react-native";
import { useSettingsStore } from "@/store/settings";
import {stopTracking, startTracking, ensurePermissions, autoClearOldLocations} from "@/lib/location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NotificationsToggle } from "@/components/NotificationsToggle";
import {SettingInputRow} from "@/components/SettingInputRow";

export default function Settings() {

  const { notificationsEnabled,
    toggleNotifications,
    samplingIntervalSec,
    setSamplingInterval,
    isTracking,
    autoClearDays,
    setAutoClearDays } = useSettingsStore();

  const [localInterval, setLocalInterval] = useState<string>(String(samplingIntervalSec));
  const [localDays, setLocalDays] = useState<string>(
      String(autoClearDays)
  );

  const applySamplingInterval = async () => {
    const n = Number(localInterval);
    if (Number.isFinite(n) && n >= 1) {
      setSamplingInterval(n);
      await AsyncStorage.setItem("settings", JSON.stringify({ samplingIntervalSec: n }));

      Alert.alert("Sampling interval updated", `Now ${n} seconds.`);

      if (isTracking) {
        await stopTracking();
        const ok = await ensurePermissions();
        if (ok) await startTracking();
      }
    } else {
      Alert.alert("Invalid value", "Enter a number >= 1");
    }
  };

  const applyAutoClearDays = async () => {
    const n = Number(localDays);
    if (Number.isFinite(n) && n >= 1) {
      setAutoClearDays(n);
      await AsyncStorage.mergeItem(
          "settings",
          JSON.stringify({ autoClearDays: n })
      );
      await autoClearOldLocations(); // נקה מיד
      Alert.alert(
          "History updated",
          `Entries older than ${n} days will be cleared automatically.`
      );
    } else {
      Alert.alert("Invalid value", "Enter a number >= 1");
    }
  };

  return (
      <View style={styles.container}>
        <NotificationsToggle
            title="Enable push notifications"
            enabled={notificationsEnabled}
            onToggle={toggleNotifications}
        />

        <SettingInputRow
            label="Sampling interval (seconds)"
            value={localInterval}
            onChange={setLocalInterval}
            onApply={applySamplingInterval}
        />

        <SettingInputRow
            label="Auto-clear history (days)"
            value={localDays}
            onChange={setLocalDays}
            onApply={applyAutoClearDays}
        />
      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  section: { gap: 8 },
  label: { fontSize: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 8,
    borderRadius: 8,
  },
});