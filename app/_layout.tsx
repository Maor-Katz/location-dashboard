import { useEffect } from "react";
import { Stack } from "expo-router";
import * as Notifications from "expo-notifications";
import * as Location from "expo-location";
import {TASK_NAME} from "@/lib/location";
import {useSettingsStore} from "@/store/settings";

// in case we have notifications, how it will display
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});

export default function RootLayout() {
    useEffect(() => {
        (async () => {
            const settings = await Notifications.getPermissionsAsync();
            if (!settings.granted) {
                await Notifications.requestPermissionsAsync();// ask user permission for notifications
            }

            const isRunning = await Location.hasStartedLocationUpdatesAsync(TASK_NAME);
            useSettingsStore.getState().setIsTracking(isRunning);
        })();
    }, []);

    return (
        <Stack>
            <Stack.Screen name="index" options={{ title: "Locations" }} />
            <Stack.Screen name="settings" options={{ title: "Settings" }} />
            <Stack.Screen name="map" options={{ title: "Map" }} />
            <Stack.Screen name="edit" options={{ title: "Edit Location" }} />
        </Stack>
    );
}