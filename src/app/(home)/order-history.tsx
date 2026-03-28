import { useListings } from '@/hooks/useListings';
import { useOrder } from '@/hooks/useOrder';
import { cancelOrder } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderHistory() {
    const router = useRouter();
    const { orders } = useOrder();
    const { decrementPlantStock } = useListings();
    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">Order History</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}>
                {orders.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-8 pt-24">
                        <View className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mb-6">
                            <MaterialCommunityIcons name="package-variant" size={48} color="#22c55e" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">No Orders Yet</Text>
                        <Text className="text-gray-400 dark:text-gray-500 text-center text-sm leading-5">
                            When you place an order, it will appear here. Start exploring plants and place your first order!
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="mt-8 bg-green-500 px-8 py-3.5 rounded-full"
                        >
                            <Text className="text-white font-bold text-sm">Browse Plants</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    orders.map((order) => (
                        <View key={order.id} className="mx-4 mb-4 bg-white dark:bg-dark-surface rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-dark-border">
                            {/* Order header */}
                            <View className="flex-row justify-between items-center mb-4">
                                <View>
                                    <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                        Order #{order.id.slice(-8).toUpperCase()}
                                    </Text>
                                    <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5">{order.date}</Text>
                                </View>
                                {order.sellerCount <= 1 && (
                                    <View className={`px-3 py-1 rounded-full ${order.statusColor}`}>
                                        <Text className={`text-xs font-bold ${order.statusText}`}>{order.status}</Text>
                                    </View>
                                )}
                                {order.sellerCount > 1 && (
                                    <View className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                                        <Text className="text-blue-700 dark:text-blue-300 text-xs font-bold">
                                            {order.sellerCount} sellers
                                        </Text>
                                    </View>
                                )}
                            </View>

                            {/* Single seller — flat item list */}
                            {order.sellerCount <= 1 && (
                                <>
                                    {order.items.map((item: any, i: number) => (
                                        <TouchableOpacity
                                            key={`${item.id}-${i}`}
                                            onPress={() => router.push(`/product/${item.id}`)}
                                        >
                                            <View className={`flex-row items-center py-3 ${i > 0 ? 'border-t border-gray-100 dark:border-gray-700' : ''}`}>
                                                <Image source={{ uri: item.image }} className="w-14 h-14 rounded-xl mr-3" resizeMode="cover" />
                                                <View className="flex-1">
                                                    <Text className="font-semibold text-gray-900 dark:text-white text-[14px]" numberOfLines={1}>{item.plantName}</Text>
                                                    <Text className="text-gray-400 dark:text-gray-500 text-xs mt-0.5">Qty: {item.quantity}</Text>
                                                </View>
                                                <View className="items-end justify-center">
                                                    <Text className="font-bold text-gray-900 dark:text-white text-sm mb-1">₹{item.price?.toFixed(2)}</Text>
                                                    {order.status === 'Delivered' && (
                                                        <TouchableOpacity
                                                            onPress={(e) => {
                                                                e.stopPropagation();
                                                                router.push({ pathname: '/add-review' as any, params: { plantId: item.id, plantName: item.plantName, sellerId: item.sellerId || order.sellerId, checkoutId: order.id } });
                                                            }}
                                                            className="bg-amber-100 dark:bg-amber-900/30 px-3 py-1 rounded-full flex-row items-center"
                                                        >
                                                            <MaterialCommunityIcons name="star" size={12} color="#d97706" />
                                                            <Text className="text-amber-700 dark:text-amber-500 text-[10px] font-extrabold ml-1 uppercase tracking-wider">Rate</Text>
                                                        </TouchableOpacity>
                                                    )}
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </>
                            )}

                            {/* Multi-seller — per-seller breakdown */}
                            {order.sellerCount > 1 && order.sellerOrders?.map((sellerOrder: any, sIdx: number) => (
                                <View key={sellerOrder.id} className={`${sIdx > 0 ? 'mt-3 pt-3 border-t border-dashed border-gray-200 dark:border-gray-700' : ''}`}>
                                    {/* Seller header */}
                                    <View className="flex-row items-center justify-between mb-2">
                                        <View className="flex-row items-center">
                                            <MaterialCommunityIcons name="store" size={14} color="#6b7280" />
                                            <Text className="text-xs font-bold text-gray-500 dark:text-gray-400 ml-1 uppercase tracking-wider">
                                                Seller {sIdx + 1}
                                            </Text>
                                        </View>
                                        <View className={`px-2.5 py-0.5 rounded-full ${sellerOrder.statusColor}`}>
                                            <Text className={`text-[10px] font-bold ${sellerOrder.statusText}`}>{sellerOrder.status}</Text>
                                        </View>
                                    </View>

                                    {/* Seller items */}
                                    {sellerOrder.items.map((item: any, i: number) => (
                                        <TouchableOpacity
                                            key={`${item.id}-${i}`}
                                            onPress={() => router.push(`/product/${item.id}`)}
                                        >
                                            <View className={`flex-row items-center py-2.5 ${i > 0 ? 'border-t border-gray-50 dark:border-gray-700/50' : ''}`}>
                                                <Image source={{ uri: item.image }} className="w-12 h-12 rounded-lg mr-3" resizeMode="cover" />
                                                <View className="flex-1">
                                                    <Text className="font-semibold text-gray-900 dark:text-white text-[13px]" numberOfLines={1}>{item.plantName}</Text>
                                                    <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5">Qty: {item.quantity}</Text>
                                                </View>
                                                <View className="items-end justify-center">
                                                    <Text className="font-bold text-gray-900 dark:text-white text-sm mb-1">₹{item.price?.toFixed(2)}</Text>
                                                    {sellerOrder.status === 'Delivered' && (
                                                        <TouchableOpacity
                                                            onPress={(e) => {
                                                                e.stopPropagation();
                                                                router.push({ pathname: '/add-review' as any, params: { plantId: item.id, plantName: item.plantName, sellerId: item.sellerId || sellerOrder.sellerId, checkoutId: order.id } });
                                                            }}
                                                            className="bg-amber-100 dark:bg-amber-900/30 px-3 py-1 rounded-full flex-row items-center"
                                                        >
                                                            <MaterialCommunityIcons name="star" size={12} color="#d97706" />
                                                            <Text className="text-amber-700 dark:text-amber-500 text-[10px] font-extrabold ml-1 uppercase tracking-wider">Rate</Text>
                                                        </TouchableOpacity>
                                                    )}
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}

                                    {/* Seller subtotal */}
                                    <View className="flex-row justify-between items-center mt-1 mb-1">
                                        <Text className="text-gray-400 dark:text-gray-500 text-xs">Subtotal (pay on delivery)</Text>
                                        <Text className="font-bold text-gray-700 dark:text-gray-300 text-sm">₹{sellerOrder.total?.toFixed(2)}</Text>
                                    </View>
                                </View>
                            ))}

                            {/* Delivery Charge */}
                            <View className="flex-row justify-between items-center mt-3">
                                <Text className="text-gray-500 dark:text-gray-400 text-sm">Delivery Charge</Text>
                                <Text className="font-bold text-gray-700 dark:text-gray-300 text-sm">₹49.00</Text>
                            </View>

                            {/* Grand Total */}
                            <View className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-2 flex-row justify-between items-center">
                                <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                                    {order.sellerCount > 1 ? 'Grand Total' : 'Total'}
                                </Text>
                                <Text className="font-extrabold text-gray-900 dark:text-white text-lg">₹{order.total?.toFixed(2)}</Text>
                            </View>

                            {/* Delivery Estimate */}
                            {order.deliveryStart && order.deliveryEnd && (
                                <View className="flex-row items-center mt-2">
                                    <MaterialCommunityIcons name="truck-delivery-outline" size={14} color="#22c55e" />
                                    <Text className="text-green-600 text-xs font-bold ml-1">Est. Delivery: {order.deliveryStart} – {order.deliveryEnd}</Text>
                                </View>
                            )}

                            {/* Actions */}
                            {/* {order.status === 'Delivered' && (
                                <TouchableOpacity className="mt-4 bg-green-500 py-3 rounded-full items-center">
                                    <Text className="text-white font-bold">Reorder</Text>
                                </TouchableOpacity>
                            )} */}
                            {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                                <TouchableOpacity
                                    className="mt-4 bg-white dark:bg-dark-surface border border-red-500 py-3 rounded-full items-center"
                                    onPress={() => {
                                        Alert.alert(
                                            "Cancel Order",
                                            "Are you sure you want to cancel this order?",
                                            [
                                                { text: "No", style: "cancel" },
                                                {
                                                    text: "Yes, Cancel",
                                                    style: "destructive",
                                                    onPress: async () => {
                                                        const promises = order.sellerOrders.map((so: any) => cancelOrder(so.id));
                                                        await Promise.all(promises);
                                                        // Restore stock dynamically for all plant items across all cancelled sub-orders
                                                        const promises2 = order.items.map((item: any) => decrementPlantStock(item.id, item.quantity));
                                                        await Promise.all(promises2);
                                                    }
                                                }
                                            ]
                                        );
                                    }}
                                >
                                    <Text className="text-red-500 font-bold">Cancel Order</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
