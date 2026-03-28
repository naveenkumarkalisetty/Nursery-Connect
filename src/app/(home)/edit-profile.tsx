import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { uploadImageAsync } from '@/services/storage';
import { ActivityIndicator, Alert, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function EditProfile() {
    const router = useRouter();
    const { user } = useAuth();
    const { profile, isLoading, saveUserProfile } = useProfile();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [bio, setBio] = useState('');
    const [city, setCity] = useState('');
    const [pincode, setPincode] = useState('');
    const [profilePicture, setProfilePicture] = useState('');
    useEffect(() => {
        if (profile) {
            setName(profile.name || '');
            setBio(profile.bio || '');
            setCity(profile.city || '');
            setPincode(profile.pincode || '');
            setPhone(profile.phone || user?.phoneNumber || '');
            setProfilePicture(profile.profilePicture || '');
        } else if (user) {
            setPhone(user.phoneNumber || '');
        }
    }, [profile, user]);

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black items-center justify-center" edges={['top']}>
                <ActivityIndicator size="large" color="#22c55e" />
            </SafeAreaView>
        );
    }

    const openCamera = async () => {
        const request = await ImagePicker.requestCameraPermissionsAsync();
        if (request.granted) {
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
                allowsMultipleSelection: false,
            });
            if (!result.canceled) {
                setProfilePicture(result.assets[0].uri);
            }
        }
    }

    const pickImage = async () => {
        const request = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (request.granted) {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
                allowsMultipleSelection: false,
            });
            if (!result.canceled) {
                setProfilePicture(result.assets[0].uri);
            }
        }
    }
    const handleSave = async () => {
        let finalProfilePicture = profilePicture;
        
        // Upload photo if it's a local URI
        if (profilePicture && profilePicture.startsWith('file://')) {
            const uploadedUrl = await uploadImageAsync(profilePicture, `profiles/${user?.uid}/profile.jpg`);
            if (uploadedUrl) {
                finalProfilePicture = uploadedUrl;
            }
        }

        saveUserProfile({ name, bio, city, pincode, phone, profilePicture: finalProfilePicture })
            .then((res) => {
                if (res) {
                    Alert.alert('Profile', 'Successfully updated!');
                    router.back();
                }
                else {
                    Alert.alert('Profile', 'Successfully updated!');
                }
            })
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 mt-2 mb-6">
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">Edit Profile</Text>
                <TouchableOpacity onPress={handleSave}>
                    <Text className="text-green-500 font-bold text-base">Save</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAwareScrollView
                contentContainerStyle={{ paddingBottom: 80 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Avatar */}
                <View className="items-center mb-8">
                    <View className="relative">
                        <Image
                            source={{ uri: profilePicture ? profilePicture : 'https://i.pravatar.cc/150?img=11' }}
                            className="w-28 h-28 rounded-full border-4 border-green-100 dark:border-green-900"
                        />
                            <TouchableOpacity className="absolute bottom-1 right-1 bg-green-500 w-9 h-9 rounded-full items-center justify-center border-4 border-[#f8fafc] dark:border-black"
                            onPress={openCamera}
                        >
                            <MaterialCommunityIcons name="camera" size={16} color="white" />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity className="mt-3"
                        onPress={pickImage}
                    >
                        <Text className="text-green-500 font-semibold text-sm">Change Photo</Text>
                    </TouchableOpacity>
                </View>

                {/* Form Fields */}
                <View className="px-4">
                    {[
                        { label: 'Full Name', value: name, setter: setName, icon: 'account-outline' as const },
                        { label: 'Phone', value: phone, setter: setPhone, icon: 'phone-outline' as const, keyboard: 'phone-pad' as const },
                        { label: 'Bio', value: bio, setter: setBio, icon: 'text' as const },
                        { label: 'City', value: city, setter: setCity, icon: 'map-marker-outline' as const },
                        { label: 'Pincode', value: pincode, setter: setPincode, icon: 'mailbox-outline' as const, keyboard: 'number-pad' as const },
                    ].map((field) => (
                        <View key={field.label} className="mb-5">
                            <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">{field.label}</Text>
                            <View className="flex-row items-center bg-white dark:bg-dark-elevated rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-gray-700">
                                <MaterialCommunityIcons name={field.icon as any} size={20} color="#9ca3af" />
                                <TextInput
                                    value={field.value}
                                    onChangeText={field.setter}
                                    placeholder={field.label}
                                    placeholderTextColor="#9ca3af"
                                    className="flex-1 ml-3 text-base text-gray-800 dark:text-white"
                                    keyboardType={(field as any).keyboard || 'default'}
                                />
                            </View>
                        </View>
                    ))}
                </View>

                {/* Save Button */}
                <View className="px-4 mt-4">
                    <TouchableOpacity onPress={handleSave} className="bg-green-500 py-4 rounded-full items-center">
                        <Text className="text-white font-bold text-lg">Save Changes</Text>
                    </TouchableOpacity>
                </View>

                {/* Delete Account */}
                <View className="px-4 mt-6">
                    <TouchableOpacity className="py-3 items-center">
                        <Text className="text-red-400 font-semibold text-sm">Delete Account</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}
