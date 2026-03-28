import { useSearch } from '@/hooks/useSearch';
import { useWishlist } from '@/hooks/useWishlist';
import { listenToPlantReviews } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { otherFruitTrees } from '../../../../src/data/plants';
const { height } = Dimensions.get('window');

export default function ProductPage() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { allPlants } = useSearch();
    const { items: wishlistItems, addToWishlist } = useWishlist();
    const { colorScheme } = useColorScheme();
    const activePlant = allPlants.find(p => p.id === id);
    const [fetchedPlant, setFetchedPlant] = useState<any>(null);
    const [isFetching, setIsFetching] = useState(true);
    const isInCart = wishlistItems.some(item => item.id === id);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [isBuyingNow, setIsBuyingNow] = useState(false);
    useEffect(() => {
        if (activePlant) {
            setIsFetching(false);
            return;
        }
        const fetchPlant = async () => {
            if (!id) return;
            try {
                const db = getFirestore();
                const docSnap = await getDoc(doc(db, 'listings', id as string));
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (!data) return;
                    setFetchedPlant({
                        id: docSnap.id,
                        plantName: data.plantName || data.name || data.plantType || '',
                        price: data.price || 0,
                        originalPrice: data.originalPrice || null,
                        images: data.images || '',
                        description: data.description || '',
                        category: data.category || '',
                        sellerId: data.sellerId || '',
                        stockQuantity: data.stockQuantity ?? 0,
                        status: data.status || 'unknown'
                    });
                }
            } catch (err) {
                console.log("Error fetching offline plant:", err);
            }
            setIsFetching(false);
        };
        fetchPlant();
    }, [id, activePlant]);

    const plant = activePlant || fetchedPlant;

    const [activeIndex, setActiveIndex] = useState(0);
    const [reviews, setReviews] = useState<any[]>([]);
    const [isFetchingReviews, setIsFetchingReviews] = useState(true);

    useEffect(() => {
        if (!id) return;
        const unsub = listenToPlantReviews(id as string, (data: any[]) => {
            setReviews(data);
            setIsFetchingReviews(false);
        });
        return () => unsub();
    }, [id]);

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    const handleScroll = (event: any) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        if (roundIndex !== activeIndex) {
            setActiveIndex(roundIndex);
        }
    };

    if (isFetching) {
        return (
            <View className="flex-1 items-center justify-center bg-white dark:bg-[#121b2a]">
                <ActivityIndicator size="large" color="#22c55e" />
            </View>
        );
    }

    if (!plant) {
        return (
            <View className="flex-1 items-center justify-center bg-white dark:bg-[#121b2a]">
                <Text className="text-xl text-gray-800 dark:text-gray-200">Plant not found</Text>
                <TouchableOpacity onPress={() => router.back()} className="mt-4 p-3 bg-green-500 rounded-lg">
                    <Text className="text-white font-bold">Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* Plant Image Header */}
                <View className="relative w-full" style={{ height: height * 0.45 }}>
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}
                        bounces={false}
                        className="w-full h-full rounded-b-[40px] overflow-hidden"
                    >
                        {(plant.images && plant.images.length > 0 ? plant.images : ['https://images.unsplash.com/photo-1628156157835-cbab3ba0a931?q=80&w=600&auto=format&fit=crop']).map((imgUrl: string, index: number) => (
                            <Image
                                key={index}
                                source={{ uri: imgUrl }}
                                style={{ width: Dimensions.get('window').width, height: '100%' }}
                                resizeMode="cover"
                            />
                        ))}
                    </ScrollView>

                    {/* Pagination Dots */}
                    {(plant.images && plant.images.length > 1) && (
                        <View className="absolute bottom-6 flex-row w-full justify-center">
                            {plant.images.map((_: string, index: number) => (
                                <View
                                    key={index}
                                    className={`h-2 rounded-full mx-1 ${activeIndex === index ? 'w-6 bg-green-500' : 'w-2 bg-white/60'}`}
                                />
                            ))}
                        </View>
                    )}

                    <SafeAreaView className="absolute top-0 w-full flex-row justify-between px-4 pt-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 bg-white/80 dark:bg-dark-elevated/80 rounded-full items-center justify-center backdrop-blur-md"
                        >
                            <MaterialCommunityIcons name="arrow-left" size={24} color={colorScheme === 'dark' ? "#ffff" : "#334155"} className="dark:color-gray-200" />
                        </TouchableOpacity>
                    </SafeAreaView>
                </View>

                {/* Plant Info */}
                <View className="px-5 pt-6">
                    <Text className="text-3xl font-extrabold text-gray-900 dark:text-white leading-tight">
                        {plant.plantName || "Premium Alphonso Mango Plant"}
                    </Text>
                    <View className="flex-row items-baseline mt-2 mb-1">
                        <Text className="text-[28px] font-bold text-[#00d053]">
                            ₹{(plant.price || 2499).toFixed(2)}
                        </Text>
                        {(plant as any).originalPrice && (plant as any).originalPrice > plant.price && (
                            <Text className="text-gray-400 text-lg line-through ml-3">
                                ₹{(plant as any).originalPrice.toFixed(2)}
                            </Text>
                        )}
                    </View>

                    {/* Stock Badge */}
                    {(plant as any).stockQuantity != null && (
                        <View className="flex-row items-center mb-3">
                            <View className={`px-3 py-1 rounded-full ${(plant as any).stockQuantity > 5 ? 'bg-green-100 dark:bg-green-900/30' : (plant as any).stockQuantity > 0 ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-red-100 dark:bg-red-900/20'}`}>
                                <Text className={`text-xs font-bold ${(plant as any).stockQuantity > 5 ? 'text-green-700 dark:text-green-300'
                                    : (plant as any).stockQuantity > 0 ? 'text-yellow-700 dark:text-yellow-300'
                                        : 'text-red-600 dark:text-red-400'
                                    }`}>
                                    {(plant as any).stockQuantity > 5 ? `In Stock (${(plant as any).stockQuantity})` : (plant as any).stockQuantity > 0 ? `Only ${(plant as any).stockQuantity} left!` : 'Out of Stock'}
                                </Text>
                            </View>
                        </View>
                    )}

                    <Text className="text-[15px] leading-6 text-gray-600 dark:text-gray-300 font-medium">
                        {plant.description || "A high-quality Alphonso mango sapling, known for its buttery, sweet fruit. This variety is the 'King of Mangoes'. It requires full sun and moderate watering. Ideal for tropical and subtropical climates."}
                    </Text>
                </View>

                {/* Plant Care Guide */}
                <View className="px-5 mt-8">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Plant Care Guide</Text>
                    <View className="flex-row justify-between">
                        {/* Water */}
                        <View className="bg-green-100/60 dark:bg-green-900/40 rounded-3xl w-[30%] py-4 items-center">
                            <MaterialCommunityIcons name="water" size={24} color="#00d053" />
                            <Text className="text-[11px] text-gray-500 dark:text-gray-400 font-bold mt-2 uppercase tracking-wide">Water</Text>
                            <Text className="text-sm text-gray-800 dark:text-gray-200 font-bold mt-1 text-center">
                                {plant.careGuide?.water || "2x Weekly"}
                            </Text>
                        </View>
                        {/* Sunlight */}
                        <View className="bg-green-100/60 dark:bg-green-900/40 rounded-3xl w-[30%] py-4 items-center">
                            <MaterialCommunityIcons name="white-balance-sunny" size={24} color="#00d053" />
                            <Text className="text-[11px] text-gray-500 dark:text-gray-400 font-bold mt-2 uppercase tracking-wide">Sunlight</Text>
                            <Text className="text-sm text-gray-800 dark:text-gray-200 font-bold mt-1 text-center">
                                {plant.careGuide?.sunlight || "Full Sun"}
                            </Text>
                        </View>
                        {/* Temperature */}
                        <View className="bg-green-100/60 dark:bg-green-900/40 rounded-3xl w-[30%] py-4 items-center">
                            <MaterialCommunityIcons name="thermometer" size={24} color="#00d053" />
                            <Text className="text-[11px] text-gray-500 dark:text-gray-400 font-bold mt-2 uppercase tracking-wide">Temp</Text>
                            <Text className="text-sm text-gray-800 dark:text-gray-200 font-bold mt-1 text-center">
                                {plant.careGuide?.temp || "20°C - 35°C"}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Customer Reviews */}
                <View className="px-5 mt-10">
                    <View className="flex-row justify-between items-center mb-5">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">Customer Reviews</Text>
                        <View className="flex-row items-center">
                            <MaterialCommunityIcons name="star" size={20} color="#eab308" />
                            <Text className="ml-1 font-bold text-gray-900 dark:text-white text-base">
                                {averageRating} <Text className="text-gray-400 font-normal text-sm">({reviews.length})</Text>
                            </Text>
                        </View>
                    </View>

                    {isFetchingReviews ? (
                        <View className="py-6 items-center flex-row justify-center min-h-[100px]">
                            <ActivityIndicator size="small" color="#22c55e" />
                        </View>
                    ) : reviews.length === 0 ? (
                        <View className="py-6 items-center justify-center bg-gray-50 dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border mt-2">
                            <MaterialCommunityIcons name="comment-outline" size={32} color="#9ca3af" />
                            <Text className="text-gray-500 dark:text-gray-400 font-medium mt-3">No reviews yet.</Text>
                            <Text className="text-gray-400 dark:text-gray-500 text-xs mt-1">Be the first to rate this plant!</Text>
                        </View>
                    ) : (
                        reviews.map((review, i) => (
                            <View key={review.id} className={`mb-6 ${i !== 0 ? 'border-t border-gray-100 dark:border-gray-800 pt-6' : ''}`}>
                                <View className="flex-row items-center mb-2">
                                    <View className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/50 items-center justify-center mr-3">
                                        <Text className="text-green-700 dark:text-green-300 font-bold">
                                            {review.buyerName ? review.buyerName.substring(0, 2).toUpperCase() : 'AN'}
                                        </Text>
                                    </View>
                                    <View className="flex-1">
                                        <View className="flex-row justify-between items-start">
                                            <Text className="font-bold text-gray-900 dark:text-white text-[15px]">{review.buyerName || 'Anonymous'}</Text>
                                            <Text className="text-[10px] text-gray-400 dark:text-gray-500">
                                                {review.createdAt ? review.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                                            </Text>
                                        </View>
                                        <View className="flex-row w-full mt-0.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <MaterialCommunityIcons key={star} name="star" size={14} color={star <= review.rating ? "#eab308" : "#e2e8f0"} />
                                            ))}
                                        </View>
                                    </View>
                                </View>
                                {review.reviewText ? (
                                    <Text className="text-gray-600 dark:text-gray-400 text-[14px] leading-5 font-medium ml-[52px]">
                                        {review.reviewText}
                                    </Text>
                                ) : (
                                    <Text className="text-gray-400 dark:text-gray-500 text-xs italic ml-[52px]">No text provided.</Text>
                                )}
                            </View>
                        ))
                    )}
                </View>

                {/* Other Fruit Trees */}
                <View className="mt-8 mb-6">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white px-5 mb-4">Other Fruit Trees</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-5">
                        {otherFruitTrees.map((tree, i) => (
                            <TouchableOpacity key={tree.id} className={`w-40 mr-4 ${i === otherFruitTrees.length - 1 ? 'pr-5' : ''}`}>
                                <Image source={{ uri: tree.images[0] }} className="w-full h-40 rounded-3xl mb-3" />
                                <Text className="font-bold text-gray-900 dark:text-white text-[15px] mb-1">{tree.plantName}</Text>
                                <Text className="text-[#00d053] font-bold text-base">₹{(tree.price).toFixed(2)}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

            </ScrollView>

            {/* Bottom Actions Floating Bar */}
            <View className="absolute bottom-0 w-full px-5 py-4 pb-8 bg-[#f8fafc]/90 dark:bg-black/90 backdrop-blur-xl border-t border-gray-100 dark:border-dark-border/50">
                <View className="flex-row" style={{ gap: 12 }}>
                    <TouchableOpacity
                        className={`flex-1 border dark:border-dark-border py-4 rounded-full items-center flex-row justify-center ${isInCart ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-500' : 'bg-[#0f172a] dark:bg-dark-surface'} ${(isAddingToCart || isBuyingNow) ? 'opacity-50' : ''}`}
                        disabled={isAddingToCart || isBuyingNow}
                        onPress={async () => {
                            if (isInCart) {
                                router.push('/wishlist' as any);
                            } else {
                                setIsAddingToCart(true);
                                await addToWishlist({ id: (id as string), plantName: plant.plantName, price: plant.price, image: plant.images[0], stockQuantity: Number((plant as any).stockQuantity ?? 1), sellerId: ((plant as any).sellerId || 'unknown') });
                                setIsAddingToCart(false);
                            }
                        }}
                    >
                        {isAddingToCart ? (
                            <ActivityIndicator color={isInCart ? '#b45309' : '#ffffff'} size="small" />
                        ) : (
                            <Text className={`font-bold text-base ${isInCart ? 'text-amber-700 dark:text-amber-500' : 'text-white'}`}>
                                {isInCart ? 'Go to Cart' : 'Add to Cart'}
                            </Text>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 py-4 rounded-full items-center ${(plant as any).stockQuantity <= 0 || plant.status === 'removed' ? 'bg-gray-400' : 'bg-[#00d053]'} ${(isAddingToCart || isBuyingNow) ? 'opacity-50' : ''}`}
                        disabled={(plant as any).stockQuantity <= 0 || plant.status === 'removed' || isAddingToCart || isBuyingNow}
                        onPress={async () => {
                            setIsBuyingNow(true);
                            await addToWishlist({ id: (id as string), plantName: plant.plantName, price: plant.price, image: plant.images[0], stockQuantity: Number((plant as any).stockQuantity ?? 1), sellerId: ((plant as any).sellerId || 'unknown') });
                            setIsBuyingNow(false);
                            router.push({
                                pathname: '/checkout/order-summary' as any,
                                params: {
                                    cartItems: JSON.stringify(
                                        [{
                                            plantId: id as string,
                                            plantName: plant.plantName,
                                            plantPrice: String(plant.price),
                                            plantImage: plant.images && plant.images.length > 0 ? plant.images[0] : 'https://images.unsplash.com/photo-1628156157835-cbab3ba0a931?q=80&w=600&auto=format&fit=crop',
                                            plantDescription: plant.description || '',
                                            sellerId: (plant as any).sellerId || 'unknown',
                                            stockQty: String((plant as any).stockQuantity ?? ''),
                                        }]
                                    )
                                }
                            })
                        }}
                    >
                        {isBuyingNow ? (
                            <ActivityIndicator color={"#ffffff"} size="small" />
                        ) : (
                            <Text className="text-white font-bold text-base">{(plant as any).stockQuantity <= 0 || plant.status === 'removed' ? 'Out of Stock' : 'Buy Now'}</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

        </SafeAreaView>
    );
}
