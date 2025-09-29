import { useState } from "react";
import {View, Text, TextInput, Alert, StyleSheet, TouchableOpacity} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useLocationStore } from "@/store/locations";

export default function Edit() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { getById, updateNote } = useLocationStore();
    const loc = id ? getById(id) : undefined;
    const [note, setNote] = useState<string>(loc?.note ?? "");

    const router = useRouter();

    if (!loc) {
        return (
            <SafeAreaView style={styles.notFoundPlaceHolder}>
                <Text style={styles.notFoundText}>Location not found</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.card}>
                <Text style={styles.editText}>Edit note for {new Date(loc.timestamp).toLocaleString()}</Text>
                <TextInput
                    placeholder="Add a note..."
                    value={note}
                    onChangeText={setNote}
                    style={styles.inputStyle}
                    multiline
                />
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => {
                        updateNote(loc.id, note);
                        Alert.alert("Saved");
                        router.back();
                    }}
                >
                    <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, paddingHorizontal: 16, backgroundColor: "#fff", gap: 16 },
    card: {
        backgroundColor: "#fff",

        borderRadius: 12,
        padding: 20,
        borderWidth: 0.5,
        borderColor: "#eee",
        gap: 16,
    },
    editText: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },
    inputStyle: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 12,
        backgroundColor: "#f9f9f9",
        textAlignVertical: "top",
        minHeight: 100,
    },
    primaryButton: {
        backgroundColor: "#1e90ff",
        borderRadius: 30,
        paddingVertical: 14,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
    notFoundPlaceHolder: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f5f5f5",
        padding: 16,
    },
    notFoundText: {
        fontSize: 18,
        color: "#888",
    },
});