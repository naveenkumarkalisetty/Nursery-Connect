import { registerForPushNotificationsAsync } from '@/services/notifications';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from 'expo-notifications';
import { Stack, useRouter } from "expo-router";
import { useColorScheme } from "nativewind";
import { useEffect } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import "../../global.css";
import { useAuth } from '../hooks/useAuth';

export default function RootLayout() {
  const { user, isLoading } = useAuth();
  const { colorScheme, setColorScheme } = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setColorScheme(savedTheme);
      }
    };
    loadTheme();
  }, [setColorScheme]);

  useEffect(() => {
    if (user?.uid) {
      registerForPushNotificationsAsync(user.uid);
    }
  }, [user?.uid])

  useEffect(() => {
    // Listener for notifications received while the app is in the foreground
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      saveNotificationLocally(notification);
    });

    // Listener for when a user interactions with a notification
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      saveNotificationLocally(response.notification);
      
      const data = response.notification.request.content.data as { type?: string; orderId?: string };

      if (data.type === 'seller_new_order') {
        router.push('/sellers/seller-orders');
      } else if (data.type === 'buyer_order_status') {
        router.push('/order-history');
      } else {
        router.push('/(home)/(tabs)');
      }
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, [router]);

  async function saveNotificationLocally(notification: Notifications.Notification) {
    try {
      const { title, body, data } = notification.request.content;
      const newNotification = {
        id: notification.request.identifier,
        title,
        body,
        data,
        receivedAt: new Date().toISOString(),
        read: false
      };

      const existing = await AsyncStorage.getItem('notifications');
      const list = JSON.parse(existing || '[]');
      
      // Prevent duplicates if possible (mostly for response listener vs received listener)
      if (!list.some((n: any) => n.id === newNotification.id)) {
        list.unshift(newNotification); // Newest first
        await AsyncStorage.setItem('notifications', JSON.stringify(list));
      }
    } catch (err) {
      console.error('Error saving notification locally:', err);
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <ActivityIndicator color={"#6366f1"} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={colorScheme === "dark" ? "#000000" : "#fff"}
      />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(home)" options={{ headerShown: false }} />
        </Stack.Protected>

      </Stack>
    </>
  );
}
