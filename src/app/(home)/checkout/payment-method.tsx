import { useListings } from '@/hooks/useListings';
import { useOrder } from '@/hooks/useOrder';
import { useWishlist } from '@/hooks/useWishlist';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const paymentOptions = [
    // { id: 'upi', label: 'UPI (Google Pay, PhonePe)', subtitle: 'Instant bank transfer', icon: 'cellphone' },
    { id: 'cod', label: 'Cash on Delivery', subtitle: 'Pay when you receive', icon: 'cash' },
];

export default function PaymentMethod() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { decrementPlantStock } = useListings();
    const { createOrder } = useOrder();
    const { removeFromWishlist } = useWishlist();
    const { totalAmount, addressName, addressLine, addressCity, addressPincode, cartItems } = params;

    const parsedCartItems = JSON.parse(cartItems as string);

    const [selectedPayment, setSelectedPayment] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const handlePayNow = async () => {
        const stockQuantities: Record<string, number> = {};
        setIsProcessing(true);
        const items = parsedCartItems.map((item: any) => {
            stockQuantities[item.plantId] = Number(item.stockQty);
            return {
                id: item.plantId,
                plantName: item.plantName,
                price: Number(item.plantPrice),
                image: item.plantImage,
                quantity: Number(item.quantity),
                sellerId: item.sellerId,
            }
        });


        const orderIds = await createOrder(items, Number(totalAmount));
        setIsProcessing(false);

        if (orderIds) {
            // Decrement stock for Firestore listings natively and defensively strip purchased items from wishlist
            const updatePromises = items.map(async (item: any) => {
                const ops = [];
                if (item.quantity && item.quantity > 0) {
                    ops.push(decrementPlantStock(item.id, -item.quantity));
                }
                ops.push(removeFromWishlist(item.id));
                await Promise.all(ops);
                return true;
            });
            await Promise.all(updatePromises);

            router.replace({
                pathname: '/checkout/order-success' as any,
                params: {
                    paymentMethod: selectedPayment,
                    orderId: orderIds[0],
                }
            });
        } else {
            Alert.alert('Error', 'Failed to place order. Please try again.');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">Payment Method</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Step Indicator */}
            <View className="flex-row items-center justify-center px-8 mb-6">
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <MaterialCommunityIcons name="check" size={16} color="white" />
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">CART</Text>
                </View>
                <View className="flex-1 h-0.5 bg-green-500 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <MaterialCommunityIcons name="check" size={16} color="white" />
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">ADDRESS</Text>
                </View>
                <View className="flex-1 h-0.5 bg-green-500 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <Text className="text-white font-bold text-sm">3</Text>
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">PAYMENT</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} className="px-4">
                {/* Order Amount */}
                <View className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 mb-6">
                    <Text className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Order Amount</Text>
                    <Text className="text-3xl font-extrabold text-green-600 mt-1">₹{Number(totalAmount).toFixed(2)}</Text>
                </View>

                {/* Delivery Address Summary */}
                <View className="bg-white dark:bg-dark-elevated rounded-2xl p-4 mb-6">
                    <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Delivering To</Text>
                    <Text className="text-base font-bold text-gray-900 dark:text-white">{addressName}</Text>
                    <Text className="text-sm text-gray-500 dark:text-gray-400">{addressLine}, {addressCity} - {addressPincode}</Text>
                </View>

                {/* Payment Options */}
                {paymentOptions.map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        onPress={() => setSelectedPayment(option.id)}
                        className={`p-5 rounded-3xl border-2 mb-4 ${selectedPayment === option.id
                            ? 'border-green-500 bg-green-50 dark:bg-dark-elevated'
                            : 'border-white dark:border-dark-border bg-white dark:bg-dark-elevated shadow-sm'
                            }`}
                    >
                        <View className='flex-row'>
                            <View className={`w-12 h-12 rounded-xl items-center justify-center mr-4 ${selectedPayment === option.id ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <MaterialCommunityIcons name={option.icon as any} size={24} color={selectedPayment === option.id ? '#22c55e' : '#9ca3af'} />
                            </View>
                            <View className="flex-1">
                                <Text className="text-base font-bold text-gray-900 dark:text-white">{option.label}</Text>
                                <Text className="text-sm text-gray-500 dark:text-gray-400">{option.subtitle}</Text>
                            </View>
                            <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selectedPayment === option.id ? 'border-green-500 bg-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                                {selectedPayment === option.id && <View className="w-2.5 h-2.5 rounded-full bg-white" />}
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}

                {/* Security Badge */}
                <View className="items-center mt-6">
                    <View className="flex-row items-center">
                        <MaterialCommunityIcons name="shield-check" size={18} color="#9ca3af" />
                        <Text className="text-gray-400 text-xs font-bold ml-1 uppercase tracking-wider">Secure 256-bit Encrypted Payment</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Pay Button */}
            <View className="absolute bottom-0 w-full px-5 py-4 pb-8 bg-[#f8fafc]/95 dark:bg-black/95 border-t border-gray-100 dark:border-dark-border">
                <TouchableOpacity
                    onPress={handlePayNow}
                    disabled={isProcessing}
                    className={`py-4 rounded-full items-center ${isProcessing ? 'bg-gray-400' : 'bg-green-500'}`}
                >
                    {isProcessing ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Pay Now</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
