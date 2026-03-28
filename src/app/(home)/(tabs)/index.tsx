import { useProfile } from '@/hooks/useProfile';
import { useWishlist } from '@/hooks/useWishlist';
import { removeFromWishlist } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories, featuredPlants, mangoVarieties } from '../../../data/plants';
import { useNotifications } from '@/hooks/useNotifications';
export default function Home() {
  const router = useRouter();
  const { profile, isLoading } = useProfile();
  const { badgeCount } = useNotifications();
  const [showAllCategories, setShowAllCategories] = useState(false);
  const visibleCategories = categories.slice(0, 5);
  const { items: wishlistItems, addToWishlist } = useWishlist();

  if (isLoading) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <ActivityIndicator color={"#6366f1"} size="large" />
      </View>
    );
  }


  const navigateToCategory = (name: string) => {
    setShowAllCategories(false);
    router.push({ pathname: '/(home)/(tabs)/search' as any, params: { category: name } });
  };


  return (
    <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

        {/* Header */}
        <View className="flex-row items-center justify-between px-4 mt-2">
          <View className="flex-row items-center space-x-2 gap-2">
            <View className="bg-green-100 p-2 rounded-full">
              <MaterialCommunityIcons name="flower-tulip" size={20} color="#00d053" />
            </View>
            <Text className="text-xl font-bold text-gray-900 dark:text-white">Plant Paradise</Text>
          </View>
          <View className="flex-row gap-3">
            <TouchableOpacity 
              onPress={() => router.push('/notifications' as any)}
              className="bg-white dark:bg-dark-surface p-2 rounded-full border border-gray-100 dark:border-dark-border relative"
            >
              <MaterialCommunityIcons name="bell-outline" size={20} color="#374151" className="dark:color-gray-300" />
              {badgeCount > 0 && (
                <View className="absolute -top-1 -right-1 bg-red-500 w-4 h-4 rounded-full items-center justify-center">
                  <Text className="text-white text-[10px] font-bold">{badgeCount > 9 ? '9+' : badgeCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity className="p-[2px] rounded-full border-2 border-green-500" onPress={() => router.push('/(home)/(tabs)/account' as any)}>
              <Image
                source={{ uri: profile?.profilePicture ? profile.profilePicture : 'https://i.pravatar.cc/100?img=11' }}
                className="w-8 h-8 rounded-full"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search — taps to search tab */}
        <TouchableOpacity className="px-4 mt-6" onPress={() => router.push('/(home)/(tabs)/search' as any)} activeOpacity={0.7}>
          <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3 border border-gray-100 dark:border-dark-border shadow-sm">
            <MaterialCommunityIcons name="magnify" size={20} color="#9ca3af" />
            <Text className="flex-1 ml-2 text-base text-gray-400">Search plants, seeds, or soil...</Text>
          </View>
        </TouchableOpacity>

        {/* Hero Banner */}
        <View className="px-4 mt-6">
          <ImageBackground
            source={{ uri: 'https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=800&auto=format&fit=crop' }}
            className="w-full h-52 rounded-3xl overflow-hidden justify-end"
            imageStyle={{ borderRadius: 24 }}
          >
            <View className="absolute inset-0 bg-black/30" />
            <View className="px-6 pb-6 relative z-10 w-full">
              <Text className="text-white text-3xl font-extrabold shadow-lg leading-tight">Curate Your{'\n'}Green Sanctuary</Text>
              <TouchableOpacity 
                className="flex-row items-center mt-3 bg-white/20 self-start px-4 py-2 rounded-full backdrop-blur-md" 
                onPress={() => router.push('/(home)/(tabs)/my-garden' as any)}
              >
                <Text className="text-white font-bold mr-1">Shop Collection</Text>
                <MaterialCommunityIcons name="arrow-right" size={16} color="white" />
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>

        {/* Categories */}
        <View className="mt-8">
          <View className="flex-row justify-between items-center px-4 mb-4">
            <Text className="text-lg font-bold text-gray-900 dark:text-white">Categories</Text>
            <TouchableOpacity onPress={() => setShowAllCategories(true)}>
              <Text className="text-green-500 font-semibold">View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
            {visibleCategories.map((cat, index) => (
              <TouchableOpacity key={cat.id} className={`items-center mr-6 ${index === visibleCategories.length - 1 ? 'pr-8' : ''}`}
                onPress={() => navigateToCategory(cat.name)}
              >
                <View className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mb-2">
                  <MaterialCommunityIcons name={cat.icon as any} size={28} color="#00d053" />
                </View>
                <Text className="text-sm text-gray-700 dark:text-gray-300 font-medium">{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Plants */}
        <View className="mt-8">
          <Text className="text-lg font-bold text-gray-900 dark:text-white px-4 mb-4">Featured Plants</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 pb-2">
            {featuredPlants.map((plant, index) => (
              <TouchableOpacity
                key={plant.id}
                className={`w-44 bg-white dark:bg-dark-surface rounded-3xl p-3 shadow-sm mr-4 ${index === featuredPlants.length - 1 ? 'pr-4 mb-2' : 'mb-2'}`}
                onPress={() => router.push(`/product/${plant.id}` as any)}
              >
                <View className="w-full h-40 bg-gray-100 dark:bg-gray-700 rounded-2xl mb-3 relative overflow-hidden">
                  <Image source={{ uri: plant.images[0] }} className="w-full h-full" resizeMode="cover" />
                  <TouchableOpacity className="absolute top-2 right-2 bg-white/80 dark:bg-gray-800/80 p-1.5 rounded-full"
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
                <Text className="font-bold text-gray-900 dark:text-white mb-1" numberOfLines={1}>{plant.plantName}</Text>
                {plant.rating ? (
                  <View className="flex-row items-center mb-1">
                    <MaterialCommunityIcons name="star" size={14} color="#eab308" />
                    <Text className="text-gray-700 dark:text-gray-300 text-[11px] font-bold ml-1">{plant.rating}</Text>
                  </View>
                ) : null}
                <View className="flex-row justify-between items-center">
                  <Text className="text-green-500 font-bold text-lg">₹{(plant.price).toFixed(2)}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <View className="w-4" />
          </ScrollView>
        </View>

        {/* Explore Mango Varieties */}
        <View className="mt-6">
          <Text className="text-lg font-bold text-gray-900 dark:text-white px-4 mb-4">Explore Mango Varieties</Text>
          <View className="px-4 flex-row flex-wrap justify-between">
            {mangoVarieties.map((mango) => (
              <TouchableOpacity
                key={mango.id}
                className="w-[47%] bg-white dark:bg-dark-surface rounded-3xl p-3 shadow-sm mb-4"
                onPress={() => router.push(`/product/${mango.id}` as any)}
              >
                <View className="w-full h-40 bg-gray-100 dark:bg-gray-700 rounded-2xl mb-3 relative overflow-hidden">
                  <Image source={{ uri: mango.images[0] }} className="w-full h-full" resizeMode="cover" />
                  <TouchableOpacity className="absolute top-2 right-2 bg-white/80 dark:bg-gray-800/80 p-1.5 rounded-full"
                    onPress={async () => {
                      const isInCart = wishlistItems.some(item => item.id === mango.id);
                      if (!isInCart) {
                        await addToWishlist({ id: mango.id, plantName: mango.plantName, price: mango.price, image: mango.images[0], stockQuantity: (mango.stockQuantity ?? 100), sellerId: (mango.sellerId || "unknown") })
                      } else {
                        await removeFromWishlist(mango.id);
                      }
                    }}
                  >
                    <MaterialCommunityIcons name={wishlistItems.some(item => item.id === mango.id) ? "heart" : "heart-outline"} size={16} color={wishlistItems.some(item => item.id === mango.id) ? "#ef4444" : "#9ca3af"} />
                  </TouchableOpacity>
                </View>
                <Text className="font-bold text-gray-900 dark:text-white mb-1" numberOfLines={1}>{mango.plantName}</Text>
                {mango.rating ? (
                  <View className="flex-row items-center mb-1">
                    <MaterialCommunityIcons name="star" size={14} color="#eab308" />
                    <Text className="text-gray-700 dark:text-gray-300 text-[11px] font-bold ml-1">{mango.rating}</Text>
                  </View>
                ) : null}
                <View className="flex-row justify-between items-center">
                  <Text className="text-green-500 font-bold text-lg">₹{(mango.price).toFixed(2)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>


      </ScrollView>
      <Modal
        visible={showAllCategories}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAllCategories(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white dark:bg-dark-surface rounded-t-3xl p-6 max-h-[80vh]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-900 dark:text-white">All Categories</Text>
              <TouchableOpacity onPress={() => setShowAllCategories(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#334155" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  className="flex-row items-center py-4 border-b border-gray-100 dark:border-gray-700"
                  onPress={() => {
                    setShowAllCategories(false);
                    navigateToCategory(cat.name);
                  }}
                >
                  <View className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center mr-4">
                    <MaterialCommunityIcons name={cat.icon as any} size={24} color="#00d053" />
                  </View>
                  <Text className="text-lg font-medium text-gray-800 dark:text-white">{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
