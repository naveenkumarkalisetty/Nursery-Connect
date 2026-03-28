import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderSummary() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { cartItems } = params;
    const itemsList = useMemo(() => {
        if (!cartItems) return [];
        return JSON.parse(cartItems as string).map((item: any) => ({
            ...item,
            plantPrice: Number(item.plantPrice),
            stockQty: Number(item.stockQty)
        }));
    }, [cartItems]);
    const [quantities, setQuantities] = useState<Record<string, number>>(() => {
        const initialQs: Record<string, number> = {};
        if (cartItems) {
            try {
                const list = JSON.parse(cartItems as string);
                list.forEach((item: any) => {
                    initialQs[item.plantId] = 1;
                });
            } catch (e) {
                // Ignore parse errors safely
            }
        }
        return initialQs;
    });

    const updateQuantity = (id: string, delta: number, maxStock: number) => {
        setQuantities(prev => {
            const current = prev[id] || 1;
            const limit = Math.max(10, maxStock || 10);
            return {
                ...prev,
                [id]: Math.max(1, Math.min(limit, current + delta))
            };
        });
    };

    const itemTotal = itemsList.reduce((sum: number, item: any) => {
        const q = quantities[item.plantId] || 1;
        return sum + (item.plantPrice * q);
    }, 0);

    const deliveryCharge = 49;
    const totalAmount = itemTotal + deliveryCharge;

    const handleNext = () => {
        const checkoutItems = itemsList.map((item: any) => ({
            ...item,
            quantity: quantities[item.plantId] || 1,
            totalAmount: item.plantPrice * (quantities[item.plantId] || 1),
        }));

        router.push({
            pathname: '/checkout/shipping-address' as any,
            params: {
                cartItems: JSON.stringify(checkoutItems),
                totalAmount: String(totalAmount)
            }
        });
    };

    if (Object.keys(quantities).length === 0) return null; // Wait for quantities to init

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">Order Summary</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Step Indicator */}
            <View className="flex-row items-center justify-center px-8 mb-6">
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <Text className="text-white font-bold text-sm">1</Text>
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">CART</Text>
                </View>
                <View className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-700 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 items-center justify-center">
                        <Text className="text-gray-500 font-bold text-sm">2</Text>
                    </View>
                    <Text className="text-gray-400 text-xs font-bold mt-1">ADDRESS</Text>
                </View>
                <View className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-700 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 items-center justify-center">
                        <Text className="text-gray-500 font-bold text-sm">3</Text>
                    </View>
                    <Text className="text-gray-400 text-xs font-bold mt-1">PAYMENT</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} className="px-4">
                {/* Product Cards */}
                {itemsList.map((item: any) => {
                    const maxStock = item.stockQty ? Number(item.stockQty) : Infinity;
                    const q = quantities[item.plantId] || 1;
                    return (
                        <View key={item.plantId} className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden mb-6 shadow-sm">
                            <Image
                                source={{ uri: item.plantImage as string }}
                                className="w-full h-48"
                                resizeMode="cover"
                            />
                            <View className="p-4">
                                <Text className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">PLANT</Text>
                                <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">{item.plantName}</Text>
                                {item.plantDescription ? (
                                    <Text className="text-gray-500 dark:text-gray-400 text-sm mb-4" numberOfLines={2}>{item.plantDescription}</Text>
                                ) : null}

                                <View className="flex-row items-center justify-between">
                                    <Text className="text-2xl font-bold text-green-600">₹{item.plantPrice.toFixed(2)}</Text>
                                    {/* Quantity Selector */}
                                    <View className="flex-row items-center bg-gray-100 dark:bg-gray-700 rounded-full">
                                        <TouchableOpacity
                                            onPress={() => updateQuantity(item.plantId, -1, maxStock)}
                                            className="w-10 h-10 items-center justify-center"
                                        >
                                            <MaterialCommunityIcons name="minus" size={20} color="#6b7280" />
                                        </TouchableOpacity>
                                        <Text className="text-gray-900 dark:text-white font-bold text-base mx-3">{q}</Text>
                                        <TouchableOpacity
                                            onPress={() => updateQuantity(item.plantId, 1, maxStock)}
                                            className="w-10 h-10 items-center justify-center"
                                        >
                                            <MaterialCommunityIcons name="plus" size={20} color="#22c55e" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View>
                    );
                })}

                {/* Payment Summary */}
                <View className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Payment Summary</Text>

                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-500 dark:text-gray-400">Item Total ({itemsList.length} items)</Text>
                        <Text className="font-bold text-gray-900 dark:text-white">₹{itemTotal.toFixed(2)}</Text>
                    </View>
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-500 dark:text-gray-400">Delivery Charge</Text>
                        <Text className="font-bold text-gray-900 dark:text-white">₹{deliveryCharge.toFixed(2)}</Text>
                    </View>

                    <View className="border-t border-dashed border-gray-200 dark:border-gray-700 my-2" />

                    <View className="flex-row justify-between mt-2">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">Total Amount</Text>
                        <Text className="text-lg font-bold text-green-600">₹{totalAmount.toFixed(2)}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Next Button */}
            <View className="absolute bottom-0 w-full px-5 py-4 pb-8 bg-[#f8fafc]/95 dark:bg-black/95 border-t border-gray-100 dark:border-dark-border">
                <TouchableOpacity
                    onPress={handleNext}
                    className="bg-green-500 py-4 rounded-full items-center flex-row justify-center"
                >
                    <Text className="text-white font-bold text-lg mr-2">Next</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
