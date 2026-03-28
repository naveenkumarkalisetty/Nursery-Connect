import { useProfile } from '@/hooks/useProfile';
import { listenToSellerReviews } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SellerRatings() {
    const router = useRouter();
    const { profile } = useProfile();
    const [reviews, setReviews] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!profile?.id) return;
        const unsubscribe = listenToSellerReviews(profile.id, (data) => {
            setReviews(data);
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [profile?.id]);

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-4 relative">
                <TouchableOpacity onPress={() => router.back()} className="mr-3 z-10 w-10 h-10 flex items-center justify-center -ml-2">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" className="dark:color-gray-200" />
                </TouchableOpacity>
                <View className="absolute w-full px-4 items-center flex-row justify-center">
                    <Text className="text-xl font-bold text-gray-900 dark:text-white">Store Ratings</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}>
                
                {isLoading ? (
                    <View className="flex-1 items-center justify-center pt-24">
                        <ActivityIndicator size="large" color="#22c55e" />
                    </View>
                ) : reviews.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-8 pt-24">
                        <View className="w-24 h-24 rounded-full bg-amber-100 dark:bg-amber-900/30 items-center justify-center mb-6">
                            <MaterialCommunityIcons name="star-outline" size={48} color="#f59e0b" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">No Ratings Yet</Text>
                        <Text className="text-gray-400 dark:text-gray-500 text-center text-sm leading-5">
                            When customers receive their plants, their ratings and reviews for your store will appear here.
                        </Text>
                    </View>
                ) : (
                    <View className="px-4">
                        {/* Rating Summary */}
                        <View className="bg-white dark:bg-dark-elevated rounded-3xl p-6 mb-6 shadow-sm items-center">
                            <Text className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Overall Store Rating</Text>
                            <View className="flex-row items-baseline mb-2">
                                <Text className="text-5xl font-extrabold text-gray-900 dark:text-white">{averageRating}</Text>
                                <Text className="text-lg text-gray-400 dark:text-gray-500 font-bold ml-1">/ 5</Text>
                            </View>
                            <View className="flex-row" style={{ gap: 4 }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <MaterialCommunityIcons 
                                        key={star}
                                        name={star <= Math.round(Number(averageRating)) ? "star" : "star-outline"} 
                                        size={24} 
                                        color="#f59e0b" 
                                    />
                                ))}
                            </View>
                            <Text className="text-gray-400 dark:text-gray-500 text-xs mt-3">Based on {reviews.length} total reviews</Text>
                        </View>

                        {/* Recent Reviews */}
                        <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4 ml-2">Recent Reviews</Text>
                        {reviews.map((review) => (
                            <View key={review.id} className="bg-white dark:bg-gray-800 rounded-3xl p-5 mb-4 shadow-sm">
                                <View className="flex-row justify-between items-start mb-2">
                                    <View>
                                        <Text className="font-bold text-gray-900 dark:text-white text-base">{review.buyerName}</Text>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Purchased: <Text className="font-semibold">{review.plantName}</Text></Text>
                                    </View>
                                    <Text className="text-[10px] text-gray-400 dark:text-gray-500">
                                        {review.createdAt ? review.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                                    </Text>
                                </View>

                                <View className="flex-row mb-3" style={{ gap: 2 }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <MaterialCommunityIcons 
                                            key={star}
                                            name={star <= review.rating ? "star" : "star-outline"} 
                                            size={16} 
                                            color="#f59e0b" 
                                        />
                                    ))}
                                </View>

                                {review.reviewText ? (
                                    <Text className="text-gray-700 dark:text-gray-300 text-sm leading-5">"{review.reviewText}"</Text>
                                ) : (
                                    <Text className="text-gray-400 dark:text-gray-500 text-sm italic">No text provided.</Text>
                                )}
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
