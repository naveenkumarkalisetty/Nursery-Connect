import { useSearch } from '@/hooks/useSearch';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories as categoryList, searchSuggestions } from '../../../data/plants';

export default function Search() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { query, setQuery, results, activeSort, setActiveSort, activeCategory, setActiveCategory } = useSearch();
    const flatListRef = useRef<FlatList>(null);

    // Read category from navigation params
    useEffect(() => {
        if (params.category) {
            setActiveCategory(params.category as string);
        }
    }, [params.category]);

    // Scroll automatically whenever active category changes
    useEffect(() => {
        if (activeCategory) {
            const index = categoryList.findIndex(cat => cat.name === activeCategory);
            if (index !== -1 && flatListRef.current) {
                setTimeout(() => {
                    try {
                        flatListRef.current?.scrollToIndex({
                            index,
                            animated: true,
                            viewPosition: 0.5
                        });
                    } catch (e) { console.log(e); }
                }, 200);
            }
        }
    }, [activeCategory]);

    const sortOptions = ['Popular', 'Price'];
    const isFiltering = query.trim().length > 0 || activeCategory.length > 0;

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>

                {/* Header */}
                <View className="flex-row items-center px-4 mt-2 mb-4">
                    <TouchableOpacity onPress={() => { setActiveCategory(''); setQuery(''); router.back(); }} className="mr-3">
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">
                        {activeCategory ? activeCategory : isFiltering ? 'Search Results' : 'Search'}
                    </Text>
                </View>

                {/* Search Input */}
                <View className="px-4 mb-4">
                    <View className="flex-row items-center bg-white dark:bg-dark-elevated rounded-2xl px-4 py-3 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <MaterialCommunityIcons name="magnify" size={20} color="#9ca3af" />
                        <TextInput
                            value={query}
                            onChangeText={setQuery}
                            placeholder={activeCategory ? `Search in ${activeCategory}...` : "Search plants..."}
                            placeholderTextColor="#9ca3af"
                            autoFocus={!activeCategory}
                            className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                        />
                        {(query.length > 0 || activeCategory) && (
                            <TouchableOpacity onPress={() => { setQuery(''); setActiveCategory(''); }}>
                                <MaterialCommunityIcons name="close-circle" size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Category Chips */}
                {/* <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-3"> */}
                <View className="pb-2">
                    <FlatList
                        ref={flatListRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={categoryList}
                        keyExtractor={(item: any) => item.id}
                        keyboardShouldPersistTaps='handled'
                        getItemLayout={(_, index) => ({ length: 110, offset: 110 * index, index })}
                        renderItem={({ item: cat }) => (
                            <TouchableOpacity
                                key={cat.id}
                                onPress={() => setActiveCategory(activeCategory === cat.name ? '' : cat.name)}
                                className={`flex-row items-center rounded-full px-4 py-2 mr-3 border ${activeCategory === cat.name
                                    ? 'bg-green-500 border-green-500'
                                    : 'bg-white dark:bg-dark-surface border-gray-200 dark:border-dark-border'
                                    }`}
                            >
                                <MaterialCommunityIcons name={cat.icon as any} size={14} color={activeCategory === cat.name ? '#fff' : '#6b7280'} />
                                <Text className={`font-semibold text-sm ml-1.5 ${activeCategory === cat.name ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>


                {/* Sort Pills */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mb-5">
                    {sortOptions.map((opt) => (
                        <TouchableOpacity
                            key={opt}
                            onPress={() => setActiveSort(opt)}
                            className={`flex-row items-center rounded-full px-4 py-2 mr-3 border ${activeSort === opt
                                ? 'bg-gray-900 dark:bg-gray-700 border-gray-900 dark:border-gray-600'
                                : 'bg-white dark:bg-dark-surface border-gray-200 dark:border-dark-border'
                                }`}
                        >
                            <Text className={`font-semibold text-sm ${activeSort === opt ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                                Sort: {opt}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {isFiltering ? (
                    <>
                        {/* Results Count */}
                        <View className="flex-row justify-between items-center px-4 mb-4">
                            <Text className="text-base font-bold text-gray-900 dark:text-white">
                                {results.length} result{results.length !== 1 ? 's' : ''} found
                            </Text>
                        </View>

                        {/* Results Grid */}
                        <View className="px-4 flex-row flex-wrap justify-between">
                            {results.map((plant) => (
                                <TouchableOpacity
                                    key={plant.id}
                                    className="w-[48%] bg-white dark:bg-dark-surface rounded-3xl p-3 shadow-sm mb-4"
                                    onPress={() => router.push(`/product/${plant.id}` as any)}
                                >
                                    <View className="relative w-full h-36 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3">
                                        <Image source={{ uri: plant.images[0] }} className="w-full h-full" resizeMode="cover" />
                                        {(plant as any).isListing && (
                                            <View className="absolute top-2 left-2 bg-green-500 px-2 py-0.5 rounded-md">
                                                <Text className="text-white text-[10px] font-bold">NURSERY</Text>
                                            </View>
                                        )}
                                    </View>

                                    {plant.rating && (
                                        <View className="flex-row items-center mb-1">
                                            <MaterialCommunityIcons name="star" size={14} color="#eab308" />
                                            <Text className="text-gray-700 dark:text-gray-300 text-xs font-bold ml-1">{plant.rating}</Text>
                                        </View>
                                    )}
                                    <Text className="font-bold text-gray-900 dark:text-white text-[14px] leading-tight" numberOfLines={2}>{plant.plantName}</Text>
                                    {(plant.plantType || plant.subtitle) ? (
                                        <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5" numberOfLines={1}>{plant.plantType || plant.subtitle}</Text>
                                    ) : null}

                                    <View className="flex-row justify-between items-center mt-2">
                                        <View>
                                            <Text className="text-green-500 font-bold text-base">₹{plant.price.toFixed(2)}</Text>
                                            {(plant as any).originalPrice && (
                                                <Text className="text-gray-400 text-xs line-through">₹{(plant as any).originalPrice.toFixed(2)}</Text>
                                            )}
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}

                            {results.length === 0 && (
                                <View className="w-full items-center py-12">
                                    <MaterialCommunityIcons name="magnify-close" size={48} color="#9ca3af" />
                                    <Text className="text-gray-500 dark:text-gray-400 text-sm mt-3 text-center">
                                        No plants found{activeCategory ? ` in ${activeCategory}` : ''}{query ? ` matching "${query}"` : ''}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </>
                ) : (
                    <>
                        {/* Empty state — suggestions */}
                        <View className="px-4 mt-2">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Explore</Text>
                            {searchSuggestions.map((sug) => (
                                <TouchableOpacity
                                    key={sug.id}
                                    className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl p-4 mb-3 shadow-sm"
                                    onPress={() => setQuery(sug.title)}
                                >
                                    <View className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full items-center justify-center mr-4">
                                        <MaterialCommunityIcons name={sug.icon as any} size={22} color="#00d053" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="font-bold text-gray-900 dark:text-white text-[15px]">{sug.title}</Text>
                                        <Text className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">{sug.subtitle}</Text>
                                    </View>
                                    <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </>
                )}

            </ScrollView>
        </SafeAreaView>
    );
}
