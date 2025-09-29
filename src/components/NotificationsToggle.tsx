import { View, Text, Switch, StyleSheet } from "react-native";

interface Props {
    title:string;
    enabled: boolean;
    onToggle: () => void;
};

export function NotificationsToggle({ title, enabled, onToggle }: Props) {
    return (
        <View style={styles.row}>
            <Text style={styles.label}>{title}</Text>
            <Switch value={enabled} onValueChange={onToggle} />
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    label: {
        fontSize: 16,
    },
});