import { useListings } from '@/hooks/useListings';
import { updateOrderStatus } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SellerOrders() {
    const router = useRouter();
    const { sellerOrders } = useListings();

    const handleUpdateStatus = (order: any, newStatus: string) => {
        Alert.alert(
            "Confirm Update",
            `Are you sure you want to mark this order as ${newStatus}?`,
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Yes, Update", 
                    onPress: async () => {
                        const success = await updateOrderStatus(order.id, newStatus);
                        if (!success) {
                            Alert.alert("Error", "Failed to update order status.");
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-4 relative">
                <TouchableOpacity onPress={() => router.back()} className="mr-3 z-10 w-10 h-10 flex items-center justify-center -ml-2">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" className="dark:color-gray-200" />
                </TouchableOpacity>
                <View className="absolute w-full px-4 items-center flex-row justify-center">
                    <Text className="text-xl font-bold text-gray-900 dark:text-white">Orders to Fulfill</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}>
                {sellerOrders.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-8 pt-24">
                        <View className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/30 items-center justify-center mb-6">
                            <MaterialCommunityIcons name="truck-outline" size={48} color="#3b82f6" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">No Orders Yet</Text>
                        <Text className="text-gray-400 dark:text-gray-500 text-center text-sm leading-5">
                            When customers purchase your listings, their orders will appear here for you to fulfill.
                        </Text>
                    </View>
                ) : (
                    sellerOrders.map((order) => {
                        // Calculate display values
                        const statusColors: Record<string, string> = {
                            pending: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
                            shipped: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
                            delivered: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
                            cancelled: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
                        };
                        const displayStatus = order.status || 'pending';
                        const colorClass = statusColors[displayStatus.toLowerCase()] || statusColors.pending;
                        const dateStr = order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recent';

                        return (
                            <View key={order.id} className="mx-4 mb-4 bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-sm">
                                {/* Order header */}
                                <View className="flex-row justify-between items-center mb-3">
                                    <View>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                            Order #{order.id.slice(-8).toUpperCase()}
                                        </Text>
                                        <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5">{dateStr}</Text>
                                    </View>
                                    <View className={`px-3 py-1 rounded-full ${colorClass.split(' text-')[0]}`}>
                                        <Text className={`text-xs font-bold text-${colorClass.split(' text-')[1]}`}>
                                            {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                                        </Text>
                                    </View>
                                </View>

                                {/* Items */}
                                <View className="mb-3">
                                    {(order.items || []).map((item: any, i: number) => (
                                        <View key={`${item.id}-${i}`} className={`flex-row items-center py-2.5 ${i > 0 ? 'border-t border-gray-50 dark:border-gray-700/50' : ''}`}>
                                            <Image source={{ uri: item.image || item.plantImage }} className="w-12 h-12 rounded-lg mr-3" resizeMode="cover" />
                                            <View className="flex-1">
                                                <Text className="font-semibold text-gray-900 dark:text-white text-[13px]" numberOfLines={1}>
                                                    {item.plantName || item.name}
                                                </Text>
                                                <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5">
                                                    Qty: {item.quantity || item.qty || 1}
                                                </Text>
                                            </View>
                                            <Text className="font-bold text-gray-900 dark:text-white text-sm">
                                                ₹{Number(item.price || item.plantPrice)?.toFixed(2)}
                                            </Text>
                                        </View>
                                    ))}
                                </View>

                                {/* Summary */}
                                <View className="flex-row justify-between items-center pt-3 border-t border-gray-100 dark:border-dark-border">
                                    <Text className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Earned</Text>
                                    <Text className="font-extrabold text-green-600 text-base">
                                        ₹{Number(order.totalAmount || 0)?.toFixed(2)}
                                    </Text>
                                </View>

                                {/* Actions */}
                                {displayStatus === 'pending' && (
                                    <TouchableOpacity 
                                        onPress={() => handleUpdateStatus(order, 'shipped')}
                                        className="mt-4 bg-blue-500 py-3.5 rounded-xl items-center flex-row justify-center"
                                    >
                                        <MaterialCommunityIcons name="truck-fast-outline" size={18} color="white" />
                                        <Text className="text-white font-bold ml-2">Mark as Shipped</Text>
                                    </TouchableOpacity>
                                )}
                                
                                {displayStatus === 'shipped' && (
                                    <TouchableOpacity 
                                        onPress={() => handleUpdateStatus(order, 'delivered')}
                                        className="mt-4 bg-green-500 py-3.5 rounded-xl items-center flex-row justify-center"
                                    >
                                        <MaterialCommunityIcons name="check-circle-outline" size={18} color="white" />
                                        <Text className="text-white font-bold ml-2">Mark as Delivered</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
