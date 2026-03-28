import { useProfile } from '@/hooks/useProfile';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs, useRouter } from "expo-router";
import { ActivityIndicator, TouchableOpacity, useColorScheme, View } from "react-native";

export default function TabsLayout() {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const { profile, isLoading } = useProfile();
    const router = useRouter();
    const isNursery = profile?.type === 'Nursery';

    if (isLoading) {
        return (
            <View className="flex-1 bg-white dark:bg-black items-center justify-center">
                <ActivityIndicator color={"#6366f1"} size="large" />
            </View>
        );
    }
    return (
        <View style={{ flex: 1 }}>
            <Tabs
                screenOptions={{
                    headerShown: false,
                    tabBarActiveTintColor: '#00d053',
                    tabBarInactiveTintColor: isDark ? '#9ca3af' : '#6b7280',
                    tabBarStyle: {
                        backgroundColor: isDark ? '#000000' : '#ffffff',
                        borderTopColor: isDark ? '#1a1b1e' : '#f3f4f6',
                        elevation: 0,
                        shadowOpacity: 0,
                        height: 60,
                        paddingBottom: 8,
                        paddingTop: 8,
                    },
                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontFamily: 'System',
                        fontWeight: '500',
                    }
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: "Home",
                        tabBarIcon: ({ color, size }) => (
                            <MaterialCommunityIcons name="home" size={size} color={color} />
                        ),
                        animation: 'shift'
                    }}
                />
                <Tabs.Screen
                    name="search"
                    options={{
                        title: "Search",
                        tabBarIcon: ({ color, size }) => (
                            <MaterialCommunityIcons name="magnify" size={size} color={color} />
                        ),
                        animation: 'shift'
                    }}
                />
                <Tabs.Screen
                    name="my-garden"
                    options={{
                        title: "My Garden",
                        tabBarIcon: ({ color, size }) => (
                            <MaterialCommunityIcons name="leaf" size={size} color={color} />
                        ),
                        animation: 'shift'
                    }}
                />
                <Tabs.Screen
                    name="account"
                    options={{
                        title: "Account",
                        tabBarIcon: ({ color, size }) => (
                            <MaterialCommunityIcons name="account" size={size} color={color} />
                        ),
                        animation: 'shift'
                    }}
                />
            </Tabs>

            {/* Floating Action Button — Nursery users only */}
            {isNursery && (
                <TouchableOpacity
                    onPress={() => router.push('/sellers/add-listing' as any)}
                    activeOpacity={0.85}
                    style={{
                        position: 'absolute',
                        bottom: 38,
                        alignSelf: 'center',
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: '#22c55e',
                        alignItems: 'center',
                        justifyContent: 'center',
                        shadowColor: '#22c55e',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.4,
                        shadowRadius: 8,
                        elevation: 8,
                    }}
                >
                    <MaterialCommunityIcons name="plus" size={30} color="white" />
                </TouchableOpacity>
            )}
        </View>
    );
}
