import { useProfile } from '@/hooks/useProfile';
import { addPlantListing } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { uploadMultipleImagesAsync } from '@/services/storage';
import { ActivityIndicator, Alert, FlatList, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categoryOptions, plantTypeOptions } from '../../../data/plants';
export default function AddListing() {
    const router = useRouter();
    const { profile } = useProfile();

    // Form state
    const [plantType, setPlantType] = useState('');
    const [customPlantType, setCustomPlantType] = useState('');
    const [plantName, setPlantName] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [description, setDescription] = useState('');
    const [city, setCity] = useState(profile?.city || '');
    const [pincode, setPincode] = useState(profile?.pincode || '');
    const [images, setImages] = useState<string[]>([]);
    // Modal state
    const [showPlantPicker, setShowPlantPicker] = useState(false);
    const [plantSearch, setPlantSearch] = useState('');
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const filteredPlants = plantTypeOptions.filter(p =>
        p.toLowerCase().includes(plantSearch.toLowerCase())
    );

    const selectedPlantType = plantType === 'Other' ? customPlantType : plantType;

    const handleImages = async () => {
        const request = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (request.granted) {
            const pickImages = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                aspect: [1, 1],
                allowsEditing: false,
                allowsMultipleSelection: true,
                quality: 0.8,
                selectionLimit: 5,
            });
            if (!pickImages.canceled) {
                setImages(prevImages => [...prevImages, ...pickImages.assets.map(img => img.uri)]);
            }
        }
    }
    const handleSubmit = async () => {
        if (!selectedPlantType.trim()) {
            Alert.alert('Required', 'Please select or enter a plant type');
            return;
        }
        if (!price.trim() || isNaN(Number(price))) {
            Alert.alert('Required', 'Please enter a valid price');
            return;
        }
        if (!originalPrice.trim() || isNaN(Number(originalPrice))) {
            Alert.alert('Required', 'Please enter a valid price');
            return;
        }
        if (!category) {
            Alert.alert('Required', 'Please select a category');
            return;
        }

        if (!images) {
            Alert.alert('Required', 'Please upload the image references of the plant');
            return;
        }
        setIsSubmitting(true);
        // Upload images to Firebase Storage
        const uploadedImages = await uploadMultipleImagesAsync(images, `listings/${profile?.uid || 'unknown'}/`);
        
        if (uploadedImages.length === 0 && images.length > 0) {
            Alert.alert('Error', 'Failed to upload images. Please check your internet connection and try again.');
            setIsSubmitting(false);
            return;
        }

        const result = await addPlantListing({
            plantType: selectedPlantType,
            plantName: plantName.trim() || selectedPlantType,
            category,
            price: Number(price),
            originalPrice: Number(originalPrice),
            stockQuantity: Number(quantity) || 1,
            description: description.trim(),
            city: city.trim(),
            pincode: pincode.trim(),
            images: uploadedImages,
        });
        setIsSubmitting(false);

        if (result) {
            Alert.alert('Success', 'Your plant listing has been published!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } else {
            Alert.alert('Error', 'Failed to create listing. Please try again.');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialCommunityIcons name="close" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">Add Plant Listing</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }} className="px-4">

                {/* Plant Type Picker */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Plant Type *</Text>
                    <TouchableOpacity
                        onPress={() => setShowPlantPicker(true)}
                        className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border"
                    >
                        <MaterialCommunityIcons name="flower" size={20} color="#9ca3af" />
                        <Text className={`flex-1 ml-3 text-base ${plantType ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                            {plantType === 'Other' ? (customPlantType || 'Specify plant name...') : (plantType || 'Select a plant type...')}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#9ca3af" />
                    </TouchableOpacity>
                </View>

                {/* Custom Plant Name (if Other selected) */}
                {plantType === 'Other' && (
                    <View className="mb-5">
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Custom Plant Name *</Text>
                        <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                            <MaterialCommunityIcons name="pencil" size={20} color="#9ca3af" />
                            <TextInput
                                value={customPlantType}
                                onChangeText={setCustomPlantType}
                                placeholder="Enter plant name"
                                placeholderTextColor="#9ca3af"
                                className="flex-1 ml-3 text-base text-gray-800 dark:text-white"
                            />
                        </View>
                    </View>
                )}

                {/* Variety / Display Name */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Variety / Display Name</Text>
                    <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                        <MaterialCommunityIcons name="tag-outline" size={20} color="#9ca3af" />
                        <TextInput
                            value={plantName}
                            onChangeText={setPlantName}
                            placeholder="e.g. Premium Grafted 3yr old"
                            placeholderTextColor="#9ca3af"
                            className="flex-1 ml-3 text-base text-gray-800 dark:text-white"
                        />
                    </View>
                </View>

                {/* Category Picker */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Category *</Text>
                    <TouchableOpacity
                        onPress={() => setShowCategoryPicker(true)}
                        className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border"
                    >
                        <MaterialCommunityIcons name="shape-outline" size={20} color="#9ca3af" />
                        <Text className={`flex-1 ml-3 text-base ${category ? 'text-gray-800 dark:text-white' : 'text-gray-400'}`}>
                            {category || 'Select a category...'}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color="#9ca3af" />
                    </TouchableOpacity>
                </View>

                {/* Price Row */}
                <View className="flex-row mb-4" style={{ gap: 12 }}>
                    <View className="flex-1">
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Market Price (₹)</Text>
                        <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                            <Text className="text-gray-400 text-base font-bold">₹</Text>
                            <TextInput
                                value={originalPrice}
                                onChangeText={setOriginalPrice}
                                placeholder="0"
                                placeholderTextColor="#9ca3af"
                                keyboardType="number-pad"
                                className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                            />
                        </View>
                        <Text className="text-[10px] text-gray-400 mt-1 ml-1">MRP / strike-through price</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Your Price (₹) *</Text>
                        <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                            <Text className="text-gray-400 text-base font-bold">₹</Text>
                            <TextInput
                                value={price}
                                onChangeText={setPrice}
                                placeholder="0"
                                placeholderTextColor="#9ca3af"
                                keyboardType="number-pad"
                                className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                            />
                        </View>
                        <Text className="text-[10px] text-gray-400 mt-1 ml-1">Selling price shown to buyers</Text>
                    </View>
                </View>

                {/* Quantity Row */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Stock Quantity *</Text>
                    <View className="flex-row items-center bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border overflow-hidden">
                        <TouchableOpacity
                            onPress={() => setQuantity(q => String(Math.max(1, (Number(q) || 1) - 1)))}
                            className="px-5 py-4 bg-gray-100 dark:bg-gray-700"
                        >
                            <Text className="text-xl font-bold text-gray-600 dark:text-gray-300">−</Text>
                        </TouchableOpacity>
                        <TextInput
                            value={quantity}
                            onChangeText={setQuantity}
                            keyboardType="number-pad"
                            textAlign="center"
                            className="flex-1 text-lg font-bold text-gray-800 dark:text-white py-3.5"
                        />
                        <TouchableOpacity
                            onPress={() => setQuantity(q => String((Number(q) || 0) + 1))}
                            className="px-5 py-4 bg-gray-100 dark:bg-gray-700"
                        >
                            <Text className="text-xl font-bold text-green-500">+</Text>
                        </TouchableOpacity>
                    </View>
                    <Text className="text-[10px] text-gray-400 mt-1 ml-1">Total units available for sale</Text>
                </View>

                {/* Description */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Description</Text>
                    <View className="bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Describe your plant — health, age, special features..."
                            placeholderTextColor="#9ca3af"
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            className="text-base text-gray-800 dark:text-white min-h-[100px]"
                        />
                    </View>
                </View>

                {/* Location */}
                <View className="mb-5">
                    <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Location</Text>
                    <View className="flex-row" style={{ gap: 12 }}>
                        <View className="flex-1 flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                            <MaterialCommunityIcons name="map-marker-outline" size={20} color="#9ca3af" />
                            <TextInput
                                value={city}
                                onChangeText={setCity}
                                placeholder="City"
                                placeholderTextColor="#9ca3af"
                                className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                            />
                        </View>
                        <View className="flex-1 flex-row items-center bg-white dark:bg-dark-surface rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-dark-border">
                            <MaterialCommunityIcons name="mailbox-outline" size={20} color="#9ca3af" />
                            <TextInput
                                value={pincode}
                                onChangeText={setPincode}
                                placeholder="Pincode"
                                placeholderTextColor="#9ca3af"
                                keyboardType="numeric"
                                className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                            />
                        </View>
                    </View>
                </View>

                {/* Photos */}
                <View className="mb-8">
                    <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Photos *</Text>
                        {images.length > 0 && (
                            <Text className="text-xs text-gray-400 dark:text-gray-500">{images.length}/5</Text>
                        )}
                    </View>

                    {images.length === 0 ? (
                        /* Empty state — show upload prompt */
                        <TouchableOpacity
                            onPress={handleImages}
                            className="bg-white dark:bg-dark-surface rounded-2xl border-2 border-dashed border-gray-200 dark:border-dark-border p-8 items-center justify-center"
                        >
                            <MaterialCommunityIcons name="camera-plus-outline" size={40} color="#9ca3af" />
                            <Text className="text-gray-400 dark:text-gray-500 text-sm mt-2 font-medium">Tap to add photos</Text>
                            <Text className="text-gray-300 dark:text-gray-600 text-xs mt-1">Up to 5 images</Text>
                        </TouchableOpacity>
                    ) : (
                        /* Image preview grid */
                        <View className="flex-row flex-wrap" style={{ gap: 10 }}>
                            {images.map((uri, index) => (
                                <View key={uri} style={{ width: '30%', aspectRatio: 1 }}>
                                    <Image
                                        source={{ uri }}
                                        className="w-full h-full rounded-2xl"
                                        resizeMode="cover"
                                    />
                                    {/* Remove button */}
                                    <TouchableOpacity
                                        onPress={() => setImages(prev => prev.filter((_, i) => i !== index))}
                                        style={{
                                            position: 'absolute',
                                            top: -6,
                                            right: -6,
                                            width: 24,
                                            height: 24,
                                            borderRadius: 12,
                                            backgroundColor: '#ef4444',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <MaterialCommunityIcons name="close" size={14} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}

                            {/* Add more tile */}
                            {images.length < 5 && (
                                <TouchableOpacity
                                    onPress={handleImages}
                                    style={{ width: '30%', aspectRatio: 1 }}
                                    className="bg-white dark:bg-dark-surface rounded-2xl border-2 border-dashed border-gray-200 dark:border-dark-border items-center justify-center"
                                >
                                    <MaterialCommunityIcons name="plus" size={28} color="#9ca3af" />
                                    <Text className="text-gray-400 text-[10px] mt-1">Add more</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>

                {/* Submit */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                    className={`py-4 rounded-full items-center ${isSubmitting ? 'bg-gray-400' : 'bg-green-500'}`}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Publish Listing</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>

            {/* Plant Type Picker Modal — Full screen to avoid keyboard issues */}
            <Modal visible={showPlantPicker} animationType="slide">
                <SafeAreaView className="flex-1 bg-white dark:bg-black">
                    <View className="flex-row items-center justify-between px-5 pt-4 pb-3">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">Select Plant Type</Text>
                        <TouchableOpacity onPress={() => { setShowPlantPicker(false); setPlantSearch(''); }}>
                            <MaterialCommunityIcons name="close" size={24} color="#9ca3af" />
                        </TouchableOpacity>
                    </View>
                    <View className="mx-5 mb-3 flex-row items-center bg-gray-100 dark:bg-gray-700 rounded-xl px-3 py-2">
                        <MaterialCommunityIcons name="magnify" size={20} color="#9ca3af" />
                        <TextInput
                            value={plantSearch}
                            onChangeText={setPlantSearch}
                            placeholder="Search plants..."
                            placeholderTextColor="#9ca3af"
                            autoFocus
                            className="flex-1 ml-2 text-base text-gray-800 dark:text-white"
                        />
                        {plantSearch.length > 0 && (
                            <TouchableOpacity onPress={() => setPlantSearch('')}>
                                <MaterialCommunityIcons name="close-circle" size={18} color="#9ca3af" />
                            </TouchableOpacity>
                        )}
                    </View>
                    <FlatList
                        data={[...filteredPlants, 'Other']}
                        keyExtractor={(item) => item}
                        keyboardShouldPersistTaps="handled"
                        initialScrollIndex={plantSearch.length === 0 && plantType ? Math.max(0, [...plantTypeOptions, 'Other'].indexOf(plantType) - 1) : 0}
                        getItemLayout={(_, index) => ({ length: 52, offset: 52 * index, index })}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => {
                                    setPlantType(item);
                                    setShowPlantPicker(false);
                                    setPlantSearch('');
                                }}
                                className={`px-5 py-3.5 flex-row items-center ${plantType === item ? 'bg-green-50 dark:bg-green-900/20' : ''}`}
                            >
                                <MaterialCommunityIcons
                                    name={item === 'Other' ? 'pencil-plus-outline' : 'leaf'}
                                    size={20}
                                    color={plantType === item ? '#22c55e' : '#9ca3af'}
                                />
                                <Text className={`ml-3 text-base ${plantType === item ? 'text-green-600 dark:text-green-400 font-bold' : 'text-gray-800 dark:text-white'}`}>
                                    {item === 'Other' ? 'Other (specify manually)' : item}
                                </Text>
                            </TouchableOpacity>
                        )}
                    />
                </SafeAreaView>
            </Modal>

            {/* Category Picker Modal */}
            <Modal visible={showCategoryPicker} animationType="slide" transparent>
                <View className="flex-1 justify-end">
                    <View className="bg-white dark:bg-dark-surface rounded-t-3xl pb-8">
                        <View className="flex-row items-center justify-between px-5 pt-5 pb-3">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white">Select Category</Text>
                            <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                        {categoryOptions.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                onPress={() => {
                                    setCategory(cat);
                                    setShowCategoryPicker(false);
                                }}
                                className={`px-5 py-3.5 flex-row items-center ${category === cat ? 'bg-green-50 dark:bg-green-900/20' : ''}`}
                            >
                                <MaterialCommunityIcons
                                    name="shape-outline"
                                    size={20}
                                    color={category === cat ? '#22c55e' : '#9ca3af'}
                                />
                                <Text className={`ml-3 text-base ${category === cat ? 'text-green-600 dark:text-green-400 font-bold' : 'text-gray-800 dark:text-white'}`}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
