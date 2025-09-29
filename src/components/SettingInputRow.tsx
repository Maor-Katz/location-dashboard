import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
    label: string;
    value: string;
    onChange: (val: string) => void;
    onApply: () => void;
    placeholder?: string;
};

export function SettingInputRow({ label, value, onChange, onApply, placeholder }: Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            <View style={styles.row}>
                <TextInput
                    style={styles.input}
                    keyboardType="number-pad"
                    value={value}
                    onChangeText={onChange}
                    placeholder={placeholder}
                />
                <Pressable style={styles.button} onPress={onApply}>
                    <Ionicons name="checkmark" size={22} color="#fff" />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 6,
        backgroundColor: "#f9f9f9",
        padding: 12,
        borderRadius: 10,
        marginBottom: 16,
    },
    label: {
        fontSize: 18,
        fontWeight: "500",
        color: "#666",
    },
    row: { flexDirection: "row", alignItems: "center" },
    input: {
        height: 41,
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 12,
        padding: 8,
        marginRight: 8,
        backgroundColor: "#f0f0f0",
    },
    button: {
        backgroundColor: "#1e90ff",
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
});