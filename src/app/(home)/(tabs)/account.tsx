import { useListings } from '@/hooks/useListings';
import { useOrder } from '@/hooks/useOrder';
import { useProfile } from '@/hooks/useProfile';
import { useWishlist } from '@/hooks/useWishlist';
import { listenToSellerReviews } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { accountSettings } from '../../../data/plants';

export default function Account() {
    const router = useRouter();
    const { profile } = useProfile();
    const { orders } = useOrder();
    const { items: wishlistItems } = useWishlist();
    const { listings, sellerOrders, isNursery } = useListings();

    const [sellerReviews, setSellerReviews] = useState<any[]>([]);

    useEffect(() => {
        if (isNursery && profile?.id) {
            const unsub = listenToSellerReviews(profile.id, setSellerReviews);
            return () => unsub();
        }
    }, [isNursery, profile?.id]);

    const averageRating = sellerReviews.length > 0
        ? (sellerReviews.reduce((acc, curr) => acc + curr.rating, 0) / sellerReviews.length).toFixed(1)
        : '—';

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await signOut(getAuth());
                    } catch (e) {
                        console.log('Logout error', e);
                    }
                },
            },
        ]);
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>

                {/* Header */}
                <View className="flex-row items-center justify-between px-4 mt-2 mb-6">
                    <TouchableOpacity onPress={() => router.back()}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 dark:text-white">My Profile</Text>
                    <TouchableOpacity onPress={() => router.push('/settings' as any)}>
                        <MaterialCommunityIcons name="cog-outline" size={24} color="#334155" />
                    </TouchableOpacity>
                </View>

                {/* Avatar */}
                <View className="items-center mb-6">
                    <View className="relative">
                        <Image
                            source={{ uri: profile?.profilePicture ? profile.profilePicture : 'https://i.pravatar.cc/150?img=11' }}
                            className="w-28 h-28 rounded-full border-4 border-green-100 dark:border-green-900"
                        />
                        <TouchableOpacity onPress={() => router.push('/edit-profile' as any)} className="absolute bottom-1 right-1 bg-green-500 w-8 h-8 rounded-full items-center justify-center border-4 border-[#f8fafc] dark:border-black">
                            <MaterialCommunityIcons name="pencil" size={14} color="white" />
                        </TouchableOpacity>
                    </View>
                    <Text className="text-2xl font-extrabold text-gray-900 dark:text-white mt-4">{profile?.name || 'Your Name'}</Text>
                    <Text className="text-gray-500 dark:text-gray-400 text-sm mt-1">{profile?.bio || 'Add a bio in Edit Profile'}</Text>
                    {profile?.city && (
                        <View className="bg-green-100 dark:bg-green-900/40 px-4 py-1.5 rounded-full mt-3">
                            <Text className="text-green-700 dark:text-green-300 text-xs font-bold">{profile.city}{profile.pincode ? ` - ${profile.pincode}` : ''}</Text>
                        </View>
                    )}
                </View>

                {/* Stats */}
                <View className="flex-row justify-center px-8 mb-8">
                    {[
                        { value: String(orders.length), label: 'ORDERS' },
                        { value: String(wishlistItems.length), label: 'SAVED' },
                        { value: '0', label: 'ALERTS' },
                    ].map((stat, i) => (
                        <View
                            key={stat.label}
                            className={`flex-1 items-center py-4 ${i < 2 ? 'border-r border-gray-200 dark:border-dark-border' : ''}`}
                        >
                            <Text className="text-3xl font-extrabold text-gray-900 dark:text-white">{stat.value}</Text>
                            <Text className="text-gray-500 dark:text-gray-400 text-[11px] font-bold mt-1 tracking-wider">{stat.label}</Text>
                        </View>
                    ))}
                </View>

                {/* Seller Dashboard — Nursery users only */}
                {isNursery && (
                    <View className="px-4 mb-8">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white">Seller Dashboard</Text>
                            <View className="bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 rounded-full">
                                <Text className="text-emerald-700 dark:text-emerald-300 text-xs font-bold">Nursery</Text>
                            </View>
                        </View>

                        <View className="flex-row" style={{ gap: 10 }}>
                            {/* Active Listings */}
                            <TouchableOpacity
                                onPress={() => router.push('/sellers/seller-listings' as any)}
                                className="flex-1 bg-white dark:bg-dark-elevated rounded-2xl p-4 shadow-sm items-center"
                            >
                                <View className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mb-2">
                                    <MaterialCommunityIcons name="store" size={24} color="#22c55e" />
                                </View>
                                <Text className="text-2xl font-extrabold text-gray-900 dark:text-white">
                                    {listings.filter(l => l.status === 'active').length}
                                </Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs font-bold mt-1">LISTINGS</Text>
                            </TouchableOpacity>

                            {/* Orders to Fulfill */}
                            <TouchableOpacity
                                onPress={() => router.push('/sellers/seller-orders' as any)}
                                className="flex-1 bg-white dark:bg-dark-elevated rounded-2xl p-4 shadow-sm items-center"
                            >
                                <View className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 items-center justify-center mb-2">
                                    <MaterialCommunityIcons name="truck-delivery-outline" size={24} color="#3b82f6" />
                                </View>
                                <Text className="text-2xl font-extrabold text-gray-900 dark:text-white">
                                    {sellerOrders.filter(o => o.status === 'pending').length}
                                </Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs font-bold mt-1">TO FULFILL</Text>
                            </TouchableOpacity>

                            {/* Rating */}
                            <TouchableOpacity
                                onPress={() => router.push('/sellers/seller-ratings' as any)}
                                className="flex-1 bg-white dark:bg-dark-elevated rounded-2xl p-4 shadow-sm items-center"
                            >
                                <View className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 items-center justify-center mb-2">
                                    <MaterialCommunityIcons name="star" size={24} color="#f59e0b" />
                                </View>
                                <Text className="text-2xl font-extrabold text-gray-900 dark:text-white">{averageRating}</Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs font-bold mt-1">
                                    {sellerReviews.length === 1 ? '1 REVIEW' : `${sellerReviews.length} REVIEWS`}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Add Listing Quick Action */}
                        <TouchableOpacity
                            onPress={() => router.push('/sellers/add-listing' as any)}
                            className="mt-4 bg-green-500 py-3.5 rounded-full items-center flex-row justify-center"
                        >
                            <MaterialCommunityIcons name="plus" size={20} color="white" />
                            <Text className="text-white font-bold text-sm ml-2">Add New Listing</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Care Reminders */}
                {/* <View className="px-4 mb-8">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">Care Reminders</Text>
                        <TouchableOpacity>
                            <Text className="text-green-500 font-semibold text-sm">View Schedule</Text>
                        </TouchableOpacity>
                    </View>
                    {careReminders.map((reminder) => (
                        <View
                            key={reminder.id}
                            className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl p-4 mb-3 shadow-sm"
                        >
                            <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${reminder.done ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <MaterialCommunityIcons name={reminder.icon as any} size={22} color={reminder.done ? '#00d053' : '#6b7280'} />
                            </View>
                            <View className="flex-1">
                                <Text className="font-bold text-gray-900 dark:text-white text-[15px]">{reminder.title}</Text>
                                <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">{reminder.time}</Text>
                            </View>
                            {reminder.done ? (
                                <View className="bg-green-500 px-4 py-1.5 rounded-full">
                                    <Text className="text-white text-xs font-bold">Done</Text>
                                </View>
                            ) : (
                                <TouchableOpacity>
                                    <MaterialCommunityIcons name="dots-horizontal" size={22} color="#9ca3af" />
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                </View> */}

                {/* Account Settings */}
                <View className="px-4">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Account Settings</Text>
                    {accountSettings.map((item) => {
                        const routeMap: Record<string, string> = {
                            'as1': '/order-history',
                            'as2': '/wishlist',
                            'as3': '/settings',
                        };
                        return (
                            <TouchableOpacity
                                key={item.id}
                                className="flex-row items-center bg-white dark:bg-dark-elevated rounded-2xl p-4 mb-3 shadow-sm"
                                onPress={() => router.push((routeMap[item.id] || '/settings') as any)}
                            >
                                <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                    <MaterialCommunityIcons name={item.icon as any} size={20} color="#6b7280" />
                                </View>
                                <Text className="flex-1 font-semibold text-gray-900 dark:text-white text-[15px]">{item.title}</Text>
                                <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        );
                    })}

                    {/* Logout */}
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="flex-row items-center bg-white dark:bg-dark-elevated rounded-2xl p-4 mt-2 shadow-sm"
                    >
                        <View className="w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-full items-center justify-center mr-4">
                            <MaterialCommunityIcons name="logout" size={20} color="#ef4444" />
                        </View>
                        <Text className="flex-1 font-semibold text-red-500 text-[15px]">Logout</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
