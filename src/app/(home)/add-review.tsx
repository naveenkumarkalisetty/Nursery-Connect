import { useProfile } from '@/hooks/useProfile';
import { addReview } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddReview() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { profile } = useProfile();

    const { plantId, plantName, sellerId, checkoutId } = params as {
        plantId: string,
        plantName: string,
        sellerId: string,
        checkoutId: string
    };

    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isFetchingPastReview, setIsFetchingPastReview] = useState(true);

    useEffect(() => {
        if (!checkoutId || !plantId) return;
        const fetchPastReview = async () => {
            try {
                const db = getFirestore();
                const docId = `${checkoutId}_${plantId}`;
                const reviewSnap = await getDoc(doc(db, 'reviews', docId));
                if (reviewSnap.exists()) {
                    const data = reviewSnap.data();
                    if (data) {
                        setRating(data.rating || 0);
                        setReviewText(data.reviewText || '');
                    }
                }
            } catch (err) {
                console.log("Error finding past review:", err);
            }
            setIsFetchingPastReview(false);
        };
        fetchPastReview();
    }, [checkoutId, plantId]);

    const handleSubmit = async () => {
        if (rating === 0) {
            Alert.alert('Required', 'Please select a star rating.');
            return;
        }

        setIsSubmitting(true);
        const buyerName = profile?.name || 'Anonymous Plant Lover';

        const success = await addReview({
            checkoutId,
            plantId,
            buyerName,
            sellerId,
            plantName,
            rating,
            reviewText: reviewText.trim()
        });

        setIsSubmitting(false);

        if (success) {
            Alert.alert('Success', 'Thank you for your rating!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } else {
            Alert.alert('Error', 'Failed to submit review. You may have already reviewed this item.');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            <Stack.Screen options={{ headerShown: false }} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                {/* Header */}
                <View className="flex-row items-center px-4 mt-2 mb-4">
                    <TouchableOpacity onPress={() => router.back()} className="mr-3 w-10 h-10 items-center justify-center -ml-2">
                        <MaterialCommunityIcons name="close" size={24} color="#334155" className="dark:color-gray-200" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">Rate Product</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }} className="px-5">

                    <View className="items-center mt-6 mb-10">
                        <View className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full items-center justify-center mb-4">
                            <MaterialCommunityIcons name="leaf" size={40} color="#22c55e" />
                        </View>
                        <Text className="text-2xl font-extrabold text-gray-900 dark:text-white text-center">{plantName}</Text>
                        <Text className="text-gray-500 dark:text-gray-400 mt-2 text-center text-sm px-6">
                            How was your experience with this plant? Your feedback helps other buyers!
                        </Text>
                    </View>

                    {/* Star Rating */}
                    {isFetchingPastReview ? (
                        <View className="bg-white dark:bg-dark-surface rounded-3xl p-6 shadow-sm items-center mb-6 min-h-[140px] justify-center">
                            <ActivityIndicator size="large" color="#f59e0b" />
                        </View>
                    ) : (
                        <View className="bg-white dark:bg-dark-surface rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-dark-border mb-6">
                            <Text className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">
                                Tap to Rate
                            </Text>
                            <View className="flex-row" style={{ gap: 8 }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity
                                        key={star}
                                        onPress={() => setRating(star)}
                                        activeOpacity={0.7}
                                        className="p-1"
                                    >
                                        <MaterialCommunityIcons
                                            name={star <= rating ? "star" : "star-outline"}
                                            size={44}
                                            color={star <= rating ? "#f59e0b" : "#d1d5db"}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Text Review */}
                    <View className="bg-white dark:bg-dark-surface rounded-3xl p-5 shadow-sm mb-8">
                        <Text className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-3">
                            Write a Review (Optional)
                        </Text>
                        <TextInput
                            value={reviewText}
                            onChangeText={setReviewText}
                            placeholder="Describe the plant's health, packaging, and your overall satisfaction..."
                            placeholderTextColor="#9ca3af"
                            multiline
                            numberOfLines={5}
                            textAlignVertical="top"
                            className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-4 text-base text-gray-900 dark:text-white h-32"
                        />
                    </View>

                    <View className="flex-1" />

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={isSubmitting || rating === 0}
                        className={`py-4 rounded-full items-center flex-row justify-center ${rating === 0 ? 'bg-gray-300 dark:bg-gray-700' :
                                isSubmitting ? 'bg-green-400' : 'bg-green-500'
                            }`}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="send" size={20} color={rating === 0 ? '#9ca3af' : 'white'} />
                                <Text className={`font-bold text-lg ml-2 ${rating === 0 ? 'text-gray-500' : 'text-white'}`}>
                                    Submit Review
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
