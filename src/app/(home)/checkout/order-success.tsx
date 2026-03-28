import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderSuccess() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { orderId } = params;

    // Prevent hardware back button from going back into the checkout flow natively
    useEffect(() => {
        const onBackPress = () => {
            router.dismissAll();
            return true;
        };
        const backSubscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
        return () => backSubscription.remove();
    }, [router]);

    const handleGoToOrders = () => {
        // Clear the entire checkout stack back to the root tabs, then pop open history cleanly
        router.dismissAll();
        setTimeout(() => {
            router.push('/order-history' as any);
        }, 100);
    };

    const handleContinueShopping = () => {
        // Clear the checkout stack and drop safely into the Home tabs
        router.dismissAll();
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-black items-center justify-center px-6" edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Success Icon */}
                <View className="items-center mt-10 mb-6">
                    <View className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mb-4">
                        <View className="w-16 h-16 rounded-full bg-green-500 items-center justify-center">
                            <MaterialCommunityIcons name="check" size={36} color="white" />
                        </View>
                    </View>
                    <Text className="text-3xl font-extrabold text-gray-900 dark:text-white text-center">Order Placed</Text>
                    <Text className="text-3xl font-extrabold text-gray-900 dark:text-white text-center">Successfully!</Text>
                    <Text className="text-gray-500 dark:text-gray-400 text-center mt-3 px-8 leading-5">
                        Your botanical treasures are being prepared with care and will be on their way to you soon.
                    </Text>
                </View>

                {/* Order ID */}
                <View className="mx-5 bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 items-center mb-8">
                    <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider">Order ID</Text>
                    <Text className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{orderId}</Text>
                </View>

                {/* Action Buttons */}
                <View className="px-5">
                    <TouchableOpacity
                        onPress={handleGoToOrders}
                        className="bg-green-500 py-4 rounded-full items-center mb-3"
                    >
                        <Text className="text-white font-bold text-lg">Go to My Orders</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleContinueShopping}
                        className="bg-[#0f172a] dark:bg-gray-800 py-4 rounded-full items-center mb-6"
                    >
                        <Text className="text-white font-bold text-lg">Continue Shopping</Text>
                    </TouchableOpacity>
                </View>

                {/* Grower's Tip */}
                <View className="mx-5 bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 items-center">
                    <Text className="text-green-700 dark:text-green-300 font-bold text-sm">🌱 Grower's Tip</Text>
                    <Text className="text-green-600 dark:text-green-400 text-xs text-center mt-1">
                        While you wait, find the perfect spot with bright, indirect sunlight for your new arrivals.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
