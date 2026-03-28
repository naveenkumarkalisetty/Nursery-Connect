import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { 
    ActivityIndicator, 
    FlatList, 
    Text, 
    TouchableOpacity, 
    View, 
    StatusBar,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface NotificationItem {
    id: string;
    title: string;
    body: string;
    receivedAt: string;
    read: boolean;
    data?: any;
}

export default function NotificationsScreen() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadNotifications = async () => {
        try {
            const data = await AsyncStorage.getItem('notifications');
            if (data) {
                setNotifications(JSON.parse(data));
            }
        } catch (err) {
            console.error('Error loading notifications:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
        markAllAsRead();
    }, []);

    const markAllAsRead = async () => {
        try {
            const data = await AsyncStorage.getItem('notifications');
            if (data) {
                const list: NotificationItem[] = JSON.parse(data);
                const updated = list.map(n => ({ ...n, read: true }));
                await AsyncStorage.setItem('notifications', JSON.stringify(updated));
            }
        } catch (err) {
            console.error('Error marking read:', err);
        }
    };

    const clearAll = () => {
        Alert.alert(
            "Clear All",
            "Are you sure you want to delete all notifications?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete", 
                    style: "destructive",
                    onPress: async () => {
                        await AsyncStorage.removeItem('notifications');
                        setNotifications([]);
                    }
                }
            ]
        );
    };

    const removeOne = async (id: string) => {
        const updated = notifications.filter(n => n.id !== id);
        setNotifications(updated);
        await AsyncStorage.setItem('notifications', JSON.stringify(updated));
    };

    const renderItem = ({ item }: { item: NotificationItem }) => (
        <View className="bg-dark-surface rounded-2xl p-4 mb-3 border border-dark-border shadow-sm">
            <View className="flex-row items-start">
                <View className="w-10 h-10 bg-green-900/20 rounded-full items-center justify-center mr-3 mt-1">
                    <MaterialCommunityIcons 
                        name={item.data?.type === 'seller_new_order' ? 'shopping' : 'bell-outline'} 
                        size={20} 
                        color="#22c55e" 
                    />
                </View>
                <View className="flex-1">
                    <View className="flex-row justify-between items-start">
                        <Text className="text-white font-bold text-base flex-1 mr-2">{item.title}</Text>
                        <TouchableOpacity onPress={() => removeOne(item.id)}>
                            <MaterialCommunityIcons name="close" size={18} color="#4b5563" />
                        </TouchableOpacity>
                    </View>
                    <Text className="text-gray-400 text-sm mt-1 mb-2 leading-5">{item.body}</Text>
                    <Text className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">
                        {new Date(item.receivedAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-black" edges={['top']}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <View className="flex-row items-center justify-between px-5 pt-2 pb-4">
                <TouchableOpacity 
                    onPress={() => router.back()}
                    className="w-10 h-10 bg-dark-surface rounded-full items-center justify-center border border-dark-border"
                >
                    <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-white">Notifications</Text>
                <TouchableOpacity 
                    onPress={clearAll}
                    disabled={notifications.length === 0}
                    className={`w-10 h-10 rounded-full items-center justify-center ${notifications.length > 0 ? 'bg-red-500/10' : 'opacity-30'}`}
                >
                    <MaterialCommunityIcons 
                        name="trash-can-outline" 
                        size={22} 
                        color={notifications.length > 0 ? "#ef4444" : "#4b5563"} 
                    />
                </TouchableOpacity>
            </View>

            {isLoading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator color="#22c55e" size="large" />
                </View>
            ) : notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center px-10">
                    <View className="w-20 h-20 bg-dark-surface rounded-full items-center justify-center mb-4">
                        <MaterialCommunityIcons name="bell-off-outline" size={40} color="#4b5563" />
                    </View>
                    <Text className="text-white text-lg font-bold text-center">No notifications yet</Text>
                    <Text className="text-gray-500 text-center mt-2 leading-5">
                        We'll notify you when there's an update on your orders or account.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}
