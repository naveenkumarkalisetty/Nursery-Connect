import { useSearch } from '@/hooks/useSearch';
import { useWishlist } from '@/hooks/useWishlist';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ImageBackground, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shopFilters } from '../../../data/plants';
export default function MyGarden() {
    const router = useRouter();
    const [activeFilter, setActiveFilter] = useState<string>('All Plants');
    const { items: wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
    const { results: plants, setQuery, query } = useSearch('Indoor');
    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

                {/* Header */}
                <View className="flex-row items-center justify-between px-4 mt-2 mb-4">
                    <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 bg-white dark:bg-dark-surface rounded-full items-center justify-center border border-gray-100 dark:border-dark-border">
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#334155" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 dark:text-white">Indoor Plants</Text>
                    <TouchableOpacity className="w-10 h-10 bg-white dark:bg-dark-surface rounded-full items-center justify-center border border-gray-100 dark:border-dark-border"
                        onPress={() => router.push({ pathname: '/(home)/(tabs)/search' as any, params: { category: 'Indoor' } })}
                    >
                        <MaterialCommunityIcons name="magnify" size={22} color="#334155" />
                    </TouchableOpacity>
                </View>

                {/* Hero Banner */}
                <View className="px-4 mb-6">
                    <ImageBackground
                        source={{ uri: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=800&auto=format&fit=crop' }}
                        className="w-full h-56 rounded-3xl overflow-hidden justify-end"
                        imageStyle={{ borderRadius: 24 }}
                    >
                        <View className="absolute inset-0 bg-black/20" />
                        <View className="px-6 pb-6 relative z-10">
                            <View className="bg-green-500/20 self-start px-3 py-1 rounded-full border border-green-500/30 mb-2">
                                <Text className="text-green-400 text-[10px] font-bold uppercase tracking-wider">Premium Selection</Text>
                            </View>
                            <Text className="text-white text-3xl font-extrabold leading-tight">Indoor Oasis</Text>
                            <Text className="text-white/70 text-sm mt-1 leading-5 max-w-[85%]">
                                Breathe life into your space with our curated indoor collection.
                            </Text>
                        </View>
                    </ImageBackground>
                </View>

                {/* Filter Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-6">
                    {shopFilters.map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            onPress={() => {
                                setActiveFilter(filter)
                                if (filter != 'All Plants') setQuery(filter)
                                else {
                                    setQuery('')
                                }
                            }}
                            className={`flex-row items-center rounded-full px-5 py-2.5 mr-3 border ${filter === activeFilter
                                ? 'bg-gray-900 dark:bg-white border-gray-900 dark:border-white'
                                : 'bg-white dark:bg-dark-surface border-gray-200 dark:border-dark-border'
                                }`}
                        >
                            <Text className={`font-semibold text-sm ${filter === activeFilter ? 'text-white dark:text-gray-900' : 'text-gray-700 dark:text-gray-300'}`}>
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Plant Grid */}
                <View className="px-4 flex-row flex-wrap justify-between">
                    {plants.map((plant) => (
                        <TouchableOpacity
                            key={plant.id}
                            className="w-[48%] bg-white dark:bg-dark-elevated rounded-3xl p-3 shadow-sm mb-4"
                            onPress={() => router.push(`/product/${plant.id}` as any)}
                        >
                            <View className="relative w-full h-40 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3">
                                <Image source={{ uri: plant.images?.[0] }} className="w-full h-full" resizeMode="cover" />
                                <TouchableOpacity className="absolute top-2 right-2 bg-bg-gray-800/80 p-1.5 rounded-full"
                                    onPress={async () => {
                                        const isItemInCart = wishlistItems.some(item => item.id === plant.id);
                                        if (!isItemInCart) {
                                            await addToWishlist({ id: plant.id, plantName: plant.plantName, price: plant.price, image: plant.images[0], stockQuantity: (plant.stockQuantity ?? 100), sellerId: (plant.sellerId || "unknown") });
                                        } else {
                                            await removeFromWishlist(plant.id);
                                        }
                                    }}
                                >
                                    <MaterialCommunityIcons name={wishlistItems.some(item => item.id === plant.id) ? "heart" : "heart-outline"} size={16} color={wishlistItems.some(item => item.id === plant.id) ? "#ef4444" : "#9ca3af"} />
                                </TouchableOpacity>
                            </View>
                            <Text className="font-bold text-gray-900 dark:text-white text-[15px] leading-tight" numberOfLines={1}>{plant.plantName}</Text>
                            {plant.rating ? (
                                <View className="flex-row items-center mt-0.5">
                                    <MaterialCommunityIcons name="star" size={14} color="#eab308" />
                                    <Text className="text-gray-700 dark:text-gray-300 text-[11px] font-bold ml-1">{plant.rating}</Text>
                                </View>
                            ) : null}
                            <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5" numberOfLines={1}>{plant.subtitle}</Text>
                            <View className="flex-row justify-between items-center mt-2">
                                <Text className="text-green-500 font-bold text-base">₹{plant.price.toFixed(2)}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
