import { Link } from "expo-router";
import { View, Text, Share, StyleSheet, TouchableOpacity } from "react-native";
import { LocationEntry, useLocationStore } from "@/store/locations";
import { MaterialIcons } from "@expo/vector-icons";
import {formatDate} from "../../utils/general-utils";

function ActionButton({ icon, color, onPress }: { icon: keyof typeof MaterialIcons.glyphMap; color: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={[styles.actionButton, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.7}>
      <MaterialIcons name={icon} size={24} color="#fff" />
    </TouchableOpacity>
  );
}

export function LocationItem({ loc }: { loc: LocationEntry }) {
  const { remove } = useLocationStore();

  const onShare = () => {
    const text = `My location at ${new Date(loc.timestamp).toLocaleString()}\nhttps://maps.google.com/?q=${loc.coords.latitude},${loc.coords.longitude}`;
    Share.share({ message: text });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.timestamp}>{formatDate(new Date(loc.timestamp))}</Text>
      <Text>Lat: {loc.coords.latitude.toFixed(6)} Lon: {loc.coords.longitude.toFixed(6)}</Text>
      {loc.note ? (
        <View style={styles.noteRow}>
          <MaterialIcons name="note" size={16} color="#555" />
          <Text style={styles.noteText}>{loc.note}</Text>
        </View>
      ) : null}

      <View style={styles.buttonsContainer}>
        <Link
          href={{
            pathname: "/map",
            params: { lat: String(loc.coords.latitude), lon: String(loc.coords.longitude), title: loc.note ?? "Location" },
          }}
          asChild
        >
          <ActionButton icon="map" color="#1e90ff" />
        </Link>

        <Link href={{ pathname: "/edit", params: { id: loc.id } }} asChild>
          <ActionButton icon="edit" color="#1e90ff" />
        </Link>

        <ActionButton icon="delete" color="#e74c3c" onPress={() => remove(loc.id)} />

        <ActionButton icon="share" color="#7f8c8d" onPress={onShare} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  timestamp: {
    fontWeight: "600",
    marginBottom: 4,
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 12,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  noteText: {
    marginLeft: 4,
    color: "#333",
    fontSize: 14,
  },
});
