import { useWishlist } from '@/hooks/useWishlist';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';



import { useSearch } from '@/hooks/useSearch';

export default function Wishlist() {
    const router = useRouter();
    const { items: wishlistItems, removeFromWishlist } = useWishlist();
    const { allPlants } = useSearch();


    const liveWishlistItems = wishlistItems.map(item => {
        const livePlant = allPlants.find(p => p.id === item.id);
        const dynamicStock = livePlant?.status === 'active' ? livePlant.stockQuantity : 0;
        return {
            ...item,
            stockQuantity: dynamicStock
        };
    });
    // Calculate total purely for securely validated in-stock items
    const inStockItems = liveWishlistItems.filter(item => item.stockQuantity > 0);
    const totalAmount = inStockItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

    const handleCheckout = () => {
        if (inStockItems.length === 0) return;

        const cartItems = inStockItems.map((plant) => {

            return {
                plantId: plant.id as string,
                plantName: plant.plantName || plant.name,
                plantPrice: String(plant.price),
                plantImage: plant.image || (plant.images && plant.images[0]) || 'https://images.unsplash.com/photo-1628156157835-cbab3ba0a931?q=80&w=600&auto=format&fit=crop',
                plantDescription: plant.description || '',
                sellerId: (plant as any).sellerId || 'unknown',
                stockQty: String((plant as any).stockQuantity ?? ''),
            }
        });

        router.push({
            pathname: '/checkout/order-summary' as any,
            params: {
                cartItems: JSON.stringify(cartItems)
            }
        });
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">Wishlist & Saved</Text>
                <View className="bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full">
                    <Text className="text-green-700 dark:text-green-300 text-xs font-bold">{wishlistItems.length} items</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}>
                {wishlistItems.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-8 pt-24">
                        <View className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 items-center justify-center mb-6">
                            <MaterialCommunityIcons name="heart-outline" size={48} color="#ef4444" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">Your Wishlist is Empty</Text>
                        <Text className="text-gray-400 dark:text-gray-500 text-center text-sm leading-5">
                            Save your favourite plants here by tapping the heart icon. They'll be waiting for you!
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="mt-8 bg-green-500 px-8 py-3.5 rounded-full"
                        >
                            <Text className="text-white font-bold text-sm">Discover Plants</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View className="px-4 flex-row flex-wrap justify-between">
                        {liveWishlistItems.map((item) => (
                            <View className="w-[48%] bg-white dark:bg-dark-elevated rounded-3xl p-3 shadow-sm mb-4" key={item.id}>
                                <View className="relative w-full h-40 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3">
                                    <TouchableOpacity key={item.id} onPress={() => router.push(`/product/${item.id}`)}>
                                        <Image source={{ uri: item.image }} className="w-full h-full" resizeMode="cover" />
                                    </TouchableOpacity>
                                    <TouchableOpacity className="absolute top-2 right-2 bg-red-500 p-1.5 rounded-full"
                                        onPress={() => removeFromWishlist(item.id)}
                                    >
                                        <MaterialCommunityIcons name="heart" size={14} color="white" />
                                    </TouchableOpacity>
                                    {item.stockQuantity <= 0 && (
                                        <View className="absolute bottom-0 left-0 right-0 bg-black/60 py-1.5">
                                            <Text className="text-white text-center text-[11px] font-bold">Out of Stock</Text>
                                        </View>
                                    )}
                                </View>
                                <Text className="font-bold text-gray-900 dark:text-white text-[14px] leading-tight" numberOfLines={1}>{item.plantName}</Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5" numberOfLines={1}>{item.subtitle}</Text>
                                <View className="flex-row justify-between items-center mt-2">
                                    <Text className="text-green-500 font-bold text-base">₹{item.price.toFixed(2)}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* Bottom Checkout Button */}
            {wishlistItems.length > 0 && inStockItems.length > 0 && (
                <View className="absolute bottom-0 w-full px-5 py-4 pb-8 bg-[#f8fafc]/95 dark:bg-black/95 border-t border-gray-100 dark:border-dark-border flex-row items-center justify-between">
                    <View>
                        <Text className="text-gray-500 dark:text-gray-400 text-sm">Total Amount</Text>
                        <Text className="text-xl font-bold text-green-600">₹{totalAmount.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={handleCheckout}
                        className="bg-green-500 py-3.5 px-8 rounded-full items-center flex-row justify-center min-w-[160px]"
                    >
                        <Text className="text-white font-bold text-lg mr-2">Checkout</Text>
                        <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
}
