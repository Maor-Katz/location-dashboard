import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import MapView, { Marker } from "react-native-maps";

export default function MapScreen() {
  const params = useLocalSearchParams<{ lat: string; lon: string; title?: string }>();
  const lat = Number(params.lat);
  const lon = Number(params.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return <View style={styles.invalidCoordinates}><Text>Invalid coordinates</Text></View>;
  }

  return (
    <MapView style={styles.map} initialRegion={{ latitude: lat, longitude: lon, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
      <Marker coordinate={{ latitude: lat, longitude: lon }} title={params.title ?? "Location"} />
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex:1
  },
  invalidCoordinates:{ flex:1, alignItems: "center", justifyContent: "center" }
});
