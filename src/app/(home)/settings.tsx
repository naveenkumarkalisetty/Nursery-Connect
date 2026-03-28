import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
interface ToggleSetting {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    iconColor: string;
    bgColor: string;
}

const notificationSettings: ToggleSetting[] = [
    { id: 'n1', title: 'Push Notifications', subtitle: 'Receive order updates and offers', icon: 'bell-ring-outline', iconColor: '#00d053', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    // { id: 'n2', title: 'Care Reminders', subtitle: 'Watering and fertilizing alerts', icon: 'water', iconColor: '#3b82f6', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    // { id: 'n3', title: 'Promotions & Sales', subtitle: 'Special deals and discounts', icon: 'tag-outline', iconColor: '#f59e0b', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
    // { id: 'n4', title: 'New Arrivals', subtitle: 'Get notified when new plants arrive', icon: 'leaf', iconColor: '#10b981', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
];

const privacySettings: ToggleSetting[] = [
    // { id: 'p1', title: 'Profile Visibility', subtitle: 'Allow others to see your profile', icon: 'eye-outline', iconColor: '#8b5cf6', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    // { id: 'p2', title: 'Share Activity', subtitle: 'Share purchases and reviews publicly', icon: 'share-variant-outline', iconColor: '#06b6d4', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
];

export default function Settings() {
    const router = useRouter();
    const { colorScheme, setColorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    const toggleTheme = async () => {
        const newTheme = isDark ? 'light' : 'dark';
        setTimeout(() => setColorScheme(newTheme), 200);
        await AsyncStorage.setItem('theme', newTheme);
    };

    const [toggles, setToggles] = useState<Record<string, boolean>>({
        n1: true,
        // n2: true,
        // n3: false,
        // n4: true,
        // p1: true,
        // p2: false,
    });

    useEffect(() => {
        const loadSettings = async () => {
            const savedToggles = await AsyncStorage.getItem('user_settings');
            if (savedToggles) {
                setToggles(JSON.parse(savedToggles));
            }
        };
        loadSettings();
    }, []);

    const toggle = async (id: string) => {
        const newToggles = { ...toggles, [id]: !toggles[id] };
        setToggles(newToggles);
        await AsyncStorage.setItem('user_settings', JSON.stringify(newToggles));
    };

    const renderToggleSection = (title: string, items: ToggleSetting[]) => (
        <View className="px-4 mb-6">
            <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">{title}</Text>
            {items.map((item, i) => (
                <View
                    key={item.id}
                    className={`flex-row items-center bg-white dark:bg-dark-surface p-4 shadow-sm ${i === 0 ? 'rounded-t-2xl' : ''} ${i === items.length - 1 ? 'rounded-b-2xl' : 'border-b border-gray-50 dark:border-dark-border'}`}
                >
                    <View className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${item.bgColor}`}>
                        <MaterialCommunityIcons name={item.icon as any} size={20} color={item.iconColor} />
                    </View>
                    <View className="flex-1 mr-3">
                        <Text className="font-semibold text-gray-900 dark:text-white text-[15px]">{item.title}</Text>
                        <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">{item.subtitle}</Text>
                    </View>
                    <Switch
                        value={toggles[item.id]}
                        onValueChange={() => toggle(item.id)}
                        trackColor={{ false: '#e5e7eb', true: '#86efac' }}
                        thumbColor={toggles[item.id] ? '#00d053' : '#f4f4f5'}
                    />
                </View>
            ))}
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-6">
                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">Settings</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

                {/* Appearance */}
                <View className="px-4 mb-6">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Appearance</Text>
                    <View className="bg-white dark:bg-dark-surface rounded-2xl p-4 shadow-sm">
                        <View className="flex-row items-center">
                            <View className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-full items-center justify-center mr-4">
                                <MaterialCommunityIcons name={isDark ? 'weather-night' : 'white-balance-sunny'} size={20} color="#6366f1" />
                            </View>
                            <View className="flex-1">
                                <Text className="font-semibold text-gray-900 dark:text-white text-[15px]">Theme</Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                                    Currently using {isDark ? 'Dark' : 'Light'} mode
                                </Text>
                            </View>
                            <Switch
                                value={isDark}
                                onValueChange={toggleTheme}
                                trackColor={{ false: '#e2e8f0', true: '#c7d2fe' }}
                                thumbColor={isDark ? '#6366f1' : '#f8fafc'}
                            />
                        </View>
                    </View>
                </View>

                {/* Notification Settings */}
                {renderToggleSection('Notifications', notificationSettings)}

                {/* Privacy */}
                {/* {renderToggleSection('Privacy', privacySettings)} */}

                {/* General */}
                {/* <View className="px-4 mb-6">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">General</Text>
                    {[
                        { title: 'Language', value: 'English', icon: 'translate', color: '#f97316' },
                        { title: 'Currency', value: '₹ INR', icon: 'currency-inr', color: '#00d053' },
                        { title: 'Measurement', value: 'Metric', icon: 'ruler', color: '#8b5cf6' },
                    ].map((item, i, arr) => (
                        <TouchableOpacity
                            key={item.title}
                            className={`flex-row items-center bg-white dark:bg-gray-800 p-4 shadow-sm ${i === 0 ? 'rounded-t-2xl' : ''} ${i === arr.length - 1 ? 'rounded-b-2xl' : 'border-b border-gray-50 dark:border-gray-750'}`}
                        >
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
                            </View>
                            <Text className="flex-1 font-semibold text-gray-900 dark:text-white text-[15px]">{item.title}</Text>
                            <Text className="text-gray-400 dark:text-gray-500 text-sm mr-2">{item.value}</Text>
                            <MaterialCommunityIcons name="chevron-right" size={18} color="#9ca3af" />
                        </TouchableOpacity>
                    ))}
                </View> */}

                {/* About */}
                <View className="px-4 mb-6">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">About</Text>
                    {[
                        { title: 'Help & Support', icon: 'help-circle-outline' },
                        { title: 'Terms of Service', icon: 'file-document-outline' },
                        { title: 'Privacy Policy', icon: 'shield-check-outline' },
                        { title: 'Rate the App', icon: 'star-outline' },
                    ].map((item, i, arr) => (
                        <TouchableOpacity
                            key={item.title}
                            className={`flex-row items-center bg-white dark:bg-gray-800 p-4 shadow-sm ${i === 0 ? 'rounded-t-2xl' : ''} ${i === arr.length - 1 ? 'rounded-b-2xl' : 'border-b border-gray-50 dark:border-gray-750'}`}
                        >
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <MaterialCommunityIcons name={item.icon as any} size={20} color="#6b7280" />
                            </View>
                            <Text className="flex-1 font-semibold text-gray-900 dark:text-white text-[15px]">{item.title}</Text>
                            <MaterialCommunityIcons name="chevron-right" size={18} color="#9ca3af" />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* App Version */}
                <View className="items-center mt-4">
                    <Text className="text-gray-400 dark:text-gray-600 text-xs">Plant Paradise v1.0.0</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
