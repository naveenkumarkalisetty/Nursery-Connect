import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useNotifications() {
    const [notifications, setNotifications] = useState<any[]>([]);

    const getItems = useCallback(async () => {
        try {
            const notificationItems = await AsyncStorage.getItem('notifications');
            const list = JSON.parse(notificationItems || '[]');
            setNotifications(list);
        } catch (err) {
            console.error('Error fetching notifications:', err);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            getItems();
        }, [getItems])
    );

    const unreadCount = notifications.filter(n => !n.read).length;

    return { 
        notifications, 
        badgeCount: unreadCount,
        refresh: getItems
    };
}
