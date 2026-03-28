import { useListings } from '@/hooks/useListings';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SellerListings() {
    const router = useRouter();
    const { listings, updatePlantListing, isLoading } = useListings();

    const toggleStatus = async (plant: any) => {
        const newStatus = plant.status === 'active' ? 'sold_out' : 'active';
        const success = await updatePlantListing(plant.id, { status: newStatus, stockQuantity: newStatus === 'active' ? 100 : 0 });
        if (!success) {
            Alert.alert("Error", "Failed to update listing status");
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center px-4 mt-2 mb-4 relative">
                <TouchableOpacity onPress={() => router.back()} className="mr-3 z-10 w-10 h-10 items-center justify-center -ml-2">
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" className="dark:color-gray-200" />
                </TouchableOpacity>
                <View className="absolute w-full px-4 items-center flex-row justify-center">
                    <Text className="text-xl font-bold text-gray-900 dark:text-white">My Listings</Text>
                </View>
            </View>

            {isLoading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#22c55e" />
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}>
                    {listings.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-8 pt-24">
                        <View className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mb-6">
                            <MaterialCommunityIcons name="store-plus" size={48} color="#22c55e" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">No Listings Yet</Text>
                        <Text className="text-gray-400 dark:text-gray-500 text-center text-sm leading-5">
                            You haven't added any plants for sale yet. Publish your first listing to start selling!
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.push('/sellers/add-listing' as any)}
                            className="mt-8 bg-green-500 px-8 py-3.5 rounded-full"
                        >
                            <Text className="text-white font-bold text-sm">Add New Listing</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    listings.map((plant) => (
                        <View key={plant.id} className="mx-4 mb-4 bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-sm">
                            <View className="flex-row">
                                <Image
                                    source={{ uri: plant.images?.[0] || 'https://images.unsplash.com/photo-1628156157835-cbab3ba0a931?q=80&w=300&auto=format&fit=crop' }}
                                    className="w-24 h-24 rounded-xl mr-4"
                                    resizeMode="cover"
                                />
                                <View className="flex-1 justify-center">
                                    <View className="flex-row justify-between items-start mb-1">
                                        <Text className="font-bold text-gray-900 dark:text-white text-[15px] flex-1 mr-2" numberOfLines={2}>
                                            {plant.plantName}
                                        </Text>
                                        <View className={`px-2.5 py-1 rounded-full ${plant.status === 'active' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                            <Text className={`text-[10px] font-bold ${plant.status === 'active' ? 'text-green-700 dark:text-green-300' : 'text-gray-500 dark:text-gray-400'}`}>
                                                {plant.status === 'active' ? 'ACTIVE' : 'SOLD OUT'}
                                            </Text>
                                        </View>
                                    </View>
                                    <View className="flex-row items-center mb-1">
                                        <Text className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                            Stock: {plant.stockQuantity ?? 0}
                                        </Text>
                                    </View>
                                    <Text className="text-green-600 font-extrabold text-lg">₹{plant.price?.toFixed(2)}</Text>
                                </View>
                            </View>

                            <View className="flex-row mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 items-center justify-between" style={{ gap: 8 }}>
                                <TouchableOpacity
                                    onPress={() => router.push(`/product/${plant.id}` as any)}
                                    className="flex-[1.5] bg-gray-100 dark:bg-gray-700 py-3 rounded-xl items-center justify-center flex-row"
                                >
                                    <MaterialCommunityIcons name="eye-outline" size={16} color="#4b5563" className="dark:color-gray-300" />
                                    <Text className="text-gray-700 dark:text-gray-300 font-bold text-xs ml-1.5">View</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => toggleStatus(plant)}
                                    className="flex-[2] bg-green-50 dark:bg-green-900/20 py-3 rounded-xl items-center justify-center flex-row"
                                >
                                    <MaterialCommunityIcons
                                        name={plant.status === 'active' ? 'cancel' : 'check-circle-outline'}
                                        size={16}
                                        color="#22c55e"
                                    />
                                    <Text className="text-green-600 dark:text-green-400 font-bold text-[11px] ml-1.5 w-full text-center">
                                        {plant.status === 'active' ? 'Mark Sold Out' : 'Mark Active'}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => {
                                        Alert.alert(
                                            "Remove Listing",
                                            "Are you sure you want to hide this listing permanently?",
                                            [
                                                { text: "Cancel", style: "cancel" },
                                                {
                                                    text: "Remove",
                                                    style: "destructive",
                                                    onPress: () => updatePlantListing(plant.id, { status: 'removed' })
                                                }
                                            ]
                                        );
                                    }}
                                    className="flex-[1] bg-red-50 dark:bg-red-900/20 py-3 rounded-xl items-center justify-center"
                                >
                                    <MaterialCommunityIcons name="trash-can-outline" size={16} color="#ef4444" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}
